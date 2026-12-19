"""deflicker.py — repair 1-frame pops in rendered frames (christmas-drop 2026-12-02: EEVEE water went dark for single
frames at 0:15-0:17; look_check flicker_s = 14). No re-render: a pixel that jumps on frame n and comes straight back on
n+1 is replaced by the average of n-1 and n+1. A drawn face moving on every frame passes that test too (an eye crosses plain
skin; facetest 2026-12-07 got smeared faces), so pixels near anything that really moved between n-1 and n+1 are left alone. Runs on the frames folder before encode (make.mjs does it on every full render).

  python3 tools/deflicker.py <frames dir> [--dry]
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

JUMP, BACK, MIN_AREA, NEAR = 25, 8, 0.004, 13   # grey levels at 90x160; area = share of the frame; NEAR = window (px) around real motion


def small(x):
    return np.asarray(Image.fromarray(x.astype(np.uint8)).convert('L').resize((90, 160), Image.BILINEAR), np.int16)


def pops(ga, gb, gc):
    moved = Image.fromarray(((np.abs(gc - ga) > JUMP) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(NEAR))
    return (np.abs(gb - ga) > JUMP) & (np.abs(gc - ga) < BACK) & (np.asarray(moved) == 0)


def selftest():
    def pic(x, dark=0):   # a face with two eyes at x on a wall, and a patch of water that may go dark
        g = np.full((160, 90), 120, np.int16); g[40:80, x:x + 36] = 210; g[55:61, x + 8:x + 12] = 20; g[55:61, x + 22:x + 26] = 20; g[120:150, 10:60] -= dark
        return g
    assert pops(pic(10), pic(16), pic(22)).mean() < MIN_AREA, 'a moving face must stay untouched'
    assert pops(pic(10), pic(10, 60), pic(10)).mean() > MIN_AREA, 'a real pop must be found'


def load(p):
    return np.asarray(Image.open(p).convert('RGB'), np.int16)


def main(d, dry=False):
    fs = sorted(f for f in os.listdir(d) if f.startswith('f_') and f.endswith('.jpg'))
    a, b = None, load(os.path.join(d, fs[0]))
    c = load(os.path.join(d, fs[1])) if len(fs) > 1 else None
    fixed = []
    for i in range(1, len(fs) - 1):
        a, b, c = b, c, load(os.path.join(d, fs[i + 1]))
        ga, gb, gc = (small(x) for x in (a, b, c))   # judged at look_check's 90x160 scale = what a viewer sees pop
        m = pops(ga, gb, gc)
        if m.mean() < MIN_AREA:
            continue
        fixed.append((i, round(m.mean() * 100, 2)))
        if dry:
            continue
        mask = Image.fromarray((m * 255).astype(np.uint8)).resize((b.shape[1], b.shape[0]), Image.BILINEAR)
        mask = mask.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(10))
        w = np.asarray(mask, np.float32)[..., None] / 255
        out = b * (1 - w) + ((a + c) / 2) * w
        b = np.clip(out, 0, 255).astype(np.int16)
        Image.fromarray(b.astype(np.uint8)).save(os.path.join(d, fs[i]), quality=95)
    print(f'deflicker: {len(fixed)} frames repaired' + ('' if not fixed else ': ' + ' '.join(f'{i}({p}%)' for i, p in fixed[:40])))


if __name__ == '__main__':
    selftest()
    main(sys.argv[1], '--dry' in sys.argv)
