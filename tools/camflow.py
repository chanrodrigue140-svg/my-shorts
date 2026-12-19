"""python3 tools/camflow.py <mp4>... : camera motion frame by frame (30 fps): push / pull / pan-track / still shares + mean speed.
Targets from the refs (2026-12-11: new2 ref1-2, refs1-6): still <= 60 %, push >= 10 %, pan/track >= 25 %, mean >= 0.05 frame widths/s, never still > 10 s (refs: still 26-52 %, push 11-20 %, mean 0.067+, still 7 s max; sobre was 89 % still, 0.011, 25 s).
Old: what kind of camera motion, frame by frame at 30 fps: zoom (push/pull = radial flow), pan/track (uniform flow), still"""
import sys, cv2, numpy as np
H, Wd = 160, 90
ys, xs = np.mgrid[0:H, 0:Wd]; rx, ry = (xs - Wd / 2), (ys - H / 2); rn = np.sqrt(rx**2 + ry**2) + 1e-6
for path in sys.argv[1:]:
    cap = cv2.VideoCapture(path); prev = None; spd = []; run = best = 0; kinds = {'push': 0, 'pull': 0, 'pan/track': 0, 'still': 0}; tot = 0
    while True:
        ok, fr = cap.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(fr, (Wd, H)), cv2.COLOR_BGR2GRAY); g[104:128, :] = 0
        if prev is not None and np.abs(g.astype(int) - prev.astype(int)).mean() < 35:
            fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 2, 9, 2, 5, 1.1, 0)
            rad = np.median((fl[..., 0] * rx + fl[..., 1] * ry) / rn) * 30 / Wd
            tr = np.hypot(np.median(fl[..., 0]), np.median(fl[..., 1])) * 30 / Wd
            k = 'still' if max(abs(rad), tr) < 0.02 else ('push' if rad > 0 else 'pull') if abs(rad) > tr else 'pan/track'
            kinds[k] += 1; tot += 1; spd.append(max(abs(rad), tr)); run = run + 1 if k == 'still' else 0; best = max(best, run)
        prev = g
    ok = kinds['still'] / tot <= 0.60 and kinds['push'] / tot >= 0.10 and np.mean(spd) >= 0.05 and best / 30 <= 10.0
    print(f'{path.split("/")[-1]:12}', '  '.join(f'{k} {v / tot * 100:4.1f}%' for k, v in kinds.items()), f' mean {np.mean(spd):.3f} fw/s  longest-still {best / 30:.1f}s ', 'OK' if ok else 'FAIL')
