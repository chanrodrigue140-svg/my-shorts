"""python3 tools/filmstats.py <mp4>...  Every frame at 30 fps against the 20 refs (bible/REFS-30FPS.md, 2026-12-14).
Per frame: camera model (affine fit of the optical flow), what the camera does NOT explain (= characters acting), joins, light.
Prints one line per video and flags values outside the refs range."""
import cv2, numpy as np, sys, collections
W, H = 180, 320
band = np.ones((H, W), bool); band[int(H*.62):int(H*.80)] = False   # caption band out
yy, xx = np.mgrid[0:H:8, 0:W:8]; pts = np.stack([xx.ravel(), yy.ravel()], 1).astype(np.float32)
pts = pts[band[pts[:, 1].astype(int), pts[:, 0].astype(int)]]
for n in sys.argv[1:]:
    cap = cv2.VideoCapture(n); ring = collections.deque(maxlen=13); rows = []; t = -1
    while True:
        ok, f = cap.read()
        if not ok: break
        t += 1; f = cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA)
        ring.append((f, cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)))
        if len(ring) < 13: continue
        c = t - 6; (fc, gc), (_, gp) = ring[6], ring[5]
        fl = cv2.calcOpticalFlowFarneback(gp, gc, None, .5, 3, 15, 3, 5, 1.2, 0)
        d = fl[pts[:, 1].astype(int), pts[:, 0].astype(int)]
        M, _ = cv2.estimateAffinePartial2D(pts, pts + d, method=cv2.RANSAC, ransacReprojThreshold=1.0)
        if M is None: M = np.eye(2, 3)
        res = np.linalg.norm(pts + d - (pts @ M[:, :2].T + M[:, 2]), axis=1)
        movers = res > 0.6                                    # points the camera move does not explain = acting
        scale = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
        diff = float(cv2.absdiff(gc, gp)[band].mean())
        a, b, cc = (x.astype(np.float32)[band] for x in (ring[0][1], ring[12][1], gc))
        blend = 99.0; den = float(((a - b) ** 2).mean())
        if den > 40:                                          # dissolve: middle frame = mix of the ends
            al = min(1, max(0, float(((cc - b) * (a - b)).mean() / den)))
            blend = float(np.abs(cc - (al * a + (1 - al) * b)).mean()) / (np.abs(cc - a).mean() + 1e-3)
        hsv = cv2.cvtColor(fc, cv2.COLOR_BGR2HSV)
        rows.append((c, diff, M[0, 2], M[1, 2], (scale - 1) * 1000, rot * 100, float(movers.mean()),
                     float(res[movers].mean()) if movers.any() else 0, blend, hsv[..., 2].mean(), hsv[..., 1].mean(),
                     float(fc[..., 2].mean() - fc[..., 0].mean())))
    a = np.array(rows); d, tx, ty, z, mv, V, S = a[:, 1], a[:, 2], a[:, 3], a[:, 4], a[:, 6], a[:, 9], a[:, 10]; sp = np.hypot(tx, ty)
    def runs(m):
        out, s = [], None
        for i, v in enumerate(list(m) + [False]):
            if v and s is None: s = i
            if not v and s is not None: out.append(i - s); s = None
        return out
    med = np.median(d); big = d > max(6, 2.5 * med)
    cut = np.array([0 < k < len(d) - 1 and d[k] > max(18, 6 * med) and d[k] > 3 * max(d[k - 1], d[k + 1]) for k in range(len(d))])
    fast = [r for r in runs(big & ((np.abs(z) > 8) | (sp > 1.5))) if r >= 5]      # a quick travel/dive: the whole frame moves as one
    mins = len(d) / 1800
    m = dict(still=np.mean((sp < .1) & (np.abs(z) < 1)), push=np.mean(z > 1), cuts=cut.sum() / mins, fast=len(fast) / mins,
             fast_f=float(np.median(fast)) if fast else 0, acting=np.mean(mv > 0.03), V=V.mean(), S=S.mean())
    # refs range (20 videos, min..max; median in bible/REFS-30FPS.md)
    rng = dict(still=(0.05, 0.31), push=(0.41, 0.67), cuts=(0.0, 7.3), fast=(6.6, 18.3), fast_f=(10, 24), acting=(0.52, 0.90), V=(99, 180), S=(86, 150))
    print(n.replace("\\", "/").split("/")[-1], "  ".join(f"{k} {v:.2f}{'' if rng[k][0] <= v <= rng[k][1] else ' <-'}" for k, v in m.items()), flush=True)
