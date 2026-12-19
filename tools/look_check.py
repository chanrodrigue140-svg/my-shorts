#!/usr/bin/env python3
"""
look_check.py — scores a finished video against the NEXUS look (rules/LOOK.md §2).

Usage:  python3 tools/look_check.py video.mp4 [faces.json] [--json]
Measures (on a small copy of every frame, 15 fps):
  brightness   CIE L* mean of the whole video, and of every second (no second may be very dark)
  blacks       % of pixels with L* < 12 (crushed shadows)
  chroma       mean CIE chroma (colour intensity; too high = neon, too low = grey)
  hard cuts    abrupt full-frame changes per minute (soft dissolves and camera moves don't count)
  frozen       longest stretch where the picture doesn't move at all (camera must always drift)
  drift        how much brightness jumps between consecutive seconds (consistency)
  cam_motion   median frame-to-frame picture motion (camera restlessness; refs ref13-17 3.8-8.4)
  flicker      seconds where parts of the picture jump for 1 frame and jump back, again and again (too-fast
               shakes, snapping poses, strobing wings). Measured at full fps. "those flickering ones".
  faces        optional: faces.json from the engine (frames where a face is cut by the edge)
Exit code 0 = PASS, 1 = FAIL.
--moody : for videos whose places are dark ON PURPOSE (night, pub, storm). Limits measured on the user's moody
          reference shorts (pub L* 37.8 / 15.7 % near-black, night hotel L* 29.8 / 19.8 %): L* 28-58, darkest second >= 12,
          near-black <= 22 %. Faces must still read; everything else is unchanged.
"""
import json, os, subprocess, sys
import numpy as np

TARGETS = {  # calibrated on 5 reference Shorts (3D: cart, bank tunnel, beekeeper, drivers; 2D: teleport)
    'L_mean': (41, 52),        # overall brightness        refs 41.6-49.4 | ours 26-52
    'L_sec_min': 18,           # darkest single second     refs 19-27     | glider v4: 7.7
    'black_pct': (0, 10),      # % near-black pixels       refs 2.7-6.3   | ours 15-38
    'chroma': (15, 34),        # colour intensity          refs 17-32reference 15.9-32.8
    'cuts_per_min': (0, 28),   # refs ref11/ref12: a cut per idea, ~20/min (old 3D refs 0-2.8)
    'frozen_s': (0, 1.2),      # longest fully-still bit   refs <= 0.47 s
    'drift': (0, 7.0),         # mean |dL*| second-to-second (consistency)  refs 3.2-5.9 (3D)
    'faces_cut': (0, 0),       # frames with a face cut by the frame edge
    'face_contrast_pct': (90, 100),   # % of sampled heads with |face L* - surrounding L*| >= 15
    'glare_pct': (0, 1.0),     # % near-white pixels (L* > 96): reference 0.5-0.92 (sun, lamps, sparks); 0.1 was stricter than the refs
    'cam_motion': (0, 8.5),    # median per-frame picture motion
}

def to_lab(rgb):
    c = np.where(rgb > 0.04045, ((rgb + 0.055) / 1.055) ** 2.4, rgb / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]], np.float32)
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883], np.float32)
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * f[..., 1] - 16; a = 500 * (f[..., 0] - f[..., 1]); b = 200 * (f[..., 1] - f[..., 2])
    return L, np.hypot(a, b)

def measure(path, fps=15, w=36, h=64):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={fps},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32) / 255
    L, C = to_lab(fr)
    # captions sit at ~70 % height: ignore that band so white text doesn't skew the numbers
    band = slice(int(h * 0.62), int(h * 0.78)); keep = np.ones(h, bool); keep[band] = False
    Lk, Ck = L[:, keep], C[:, keep]
    n = len(fr); dur = n / fps
    d = np.abs(np.diff(L, axis=0)).mean((1, 2))                     # frame-to-frame change
    # hard cut = one big jump that is much larger than the frames around it (a dissolve spreads over several)
    cuts = []
    for i in range(len(d)):
        lo, hi = max(0, i - 4), min(len(d), i + 5)
        around = np.median(np.r_[d[lo:i], d[i + 1:hi]]) if hi - lo > 1 else 0
        prev = d[i - 1] if i > 0 else 0; nxt = d[i + 1] if i + 1 < len(d) else 0
        lone = prev < 0.4 * d[i] and nxt < 0.4 * d[i]           # a dissolve spreads the change over several frames
        if d[i] > 9 and d[i] > 4 * (around + 0.4) and lone and (not cuts or i - cuts[-1] > 3): cuts.append(i)
    still = d < 0.12; run = best = 0
    for s in still: run = run + 1 if s else 0; best = max(best, run)
    secs = int(dur); Ls = Lk[:secs * fps].reshape(secs, fps, -1).mean((1, 2)) if secs else np.array([Lk.mean()])
    return {
        'duration_s': round(dur, 2),
        'L_mean': round(float(Lk.mean()), 1),
        'L_sec_min': round(float(Ls.min()), 1),
        'black_pct': round(float((Lk < 12).mean() * 100), 1),
        'glare_pct': round(float((Lk > 96).mean() * 100), 2),
        'chroma': round(float(Ck.mean()), 1),
        'cuts_per_min': round(len(cuts) / dur * 60, 1),
        'cut_times': [round((c + 1) / fps, 2) for c in cuts],
        'frozen_s': round(best / fps, 2),
        'drift': round(float(np.abs(np.diff(Ls)).mean()) if len(Ls) > 1 else 0.0, 1),
        'dark_seconds': [i for i, v in enumerate(Ls) if v < TARGETS['L_sec_min']],
    }

def flicker(path, w=90, h=160, fps=30):
    """Seconds with >= 4 frames where >0.8 % of pixels jump and come straight back (a 1-frame pop)."""
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
    keep = np.ones(h, bool); keep[int(h * 0.62):int(h * 0.78)] = False     # ignore the caption band
    a = a[:, keep]
    pop = ((np.abs(a[1:-1] - a[:-2]) > 25) & (np.abs(a[2:] - a[:-2]) < 8)).mean((1, 2))
    hits = np.nonzero(pop > 0.008)[0] + 1
    secs = np.bincount(hits // fps, minlength=len(a) // fps + 1)
    return [int(s) for s in np.nonzero(secs >= 4)[0]]

def cam_motion(path, w=90, h=160):
    """Median mean-abs grey change per frame (caption band ignored): how hard the camera/picture moves frame to frame.
    Refs ref13-17 (trending paper-character 3D shorts) 3.8-8.4; above ~8.5 reads as restless zooms and whips."""
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    keep = np.ones(h, bool); keep[int(h * 0.55):int(h * 0.82)] = False
    a = a[:, keep]
    return round(float(np.median(np.abs(np.diff(a, axis=0)).mean((1, 2)))), 2)

def face_contrast(path, heads, w=180, h=320):
    """heads.json rows [frame, x, y, rx, ry] (camera-view 0..1, y up, every 15 f) -> % of heads that stand out (>= 15 L*)"""
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps=2,scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    L, _ = to_lab(np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32) / 255)
    yy, xx = np.mgrid[0:h, 0:w]
    good = n = 0
    for f, x, y, rx, ry in heads:
        k = round(f / 15)
        if k >= len(L): continue
        d = np.hypot((xx / w - x) / rx, ((h - yy) / h - y) / ry)   # distance in head radii (image rows run top-down)
        face, ring = L[k][d < 1.0], L[k][(d > 1.4) & (d < 2.4)]
        if face.size < 4 or ring.size < 4: continue
        # the pale head is what reads: its 75th percentile ignores eyes, brows, hair and the projected centre sitting a little high
        n += 1; good += abs(float(np.percentile(face, 75)) - float(np.median(ring))) >= 15
    return round(100 * good / n, 1) if n else None

def verdict(m):
    rows, ok = [], True
    for k, t in TARGETS.items():
        if k not in m: continue
        v = m[k]
        good = (v >= t) if isinstance(t, (int, float)) else (t[0] <= v <= t[1])
        ok &= good
        rows.append((k, v, t, good))
    return ok, rows

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: print(__doc__); sys.exit(2)
    if '--moody' in sys.argv:
        TARGETS.update({'L_mean': (28, 58), 'L_sec_min': 12, 'black_pct': (0, 22)})
    m = measure(args[0])
    fl = flicker(args[0]); m['flicker_s'] = len(fl); m['flicker_seconds'] = fl   # shortcut: info only — it flags 19-47 s on the refs (motion blur), judge flicker by eye on the contact sheet
    m['cam_motion'] = cam_motion(args[0])
    if len(args) > 1:
        faces = json.load(open(args[1]))
        m['faces_cut'] = len(faces); m['faces_cut_frames'] = faces[:20]
        hp = args[1].replace('.faces.json', '.heads.json')
        if os.path.exists(hp):
            fc = face_contrast(args[0], json.load(open(hp)))
            if fc is not None: m['face_contrast_pct'] = fc
    ok, rows = verdict(m)
    if '--json' in sys.argv: print(json.dumps({'pass': ok, **m}, indent=1)); sys.exit(0 if ok else 1)
    print(f"LOOK CHECK  {args[0]}  ({m['duration_s']} s)")
    for k, v, t, good in rows:
        tt = f">= {t}" if isinstance(t, (int, float)) else f"{t[0]}-{t[1]}"
        print(f"  {'OK  ' if good else 'FAIL'} {k:13} {v!s:>8}   target {tt}")
    if m['cut_times']: print('  hard cuts at:', ', '.join(f'{c}s' for c in m['cut_times'][:30]))
    if m['dark_seconds']: print('  too-dark seconds:', m['dark_seconds'][:30])
    if m.get('flicker_seconds'): print('  flicker at seconds:', m['flicker_seconds'][:30])
    if m.get('faces_cut_frames'): print('  faces cut at frames:', m['faces_cut_frames'])
    print('PASS' if ok else 'FAIL')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
