"""channel_look.py — rolls this channel's own colours and building style into channel/look.json (read by engine/make.mjs).

  python3 tools/channel_look.py         makes the look once; an existing look is kept (a channel keeps its world)
  python3 tools/channel_look.py new     rolls another one (only when the user asks)
  python3 tools/channel_look.py test    self-check

Random on purpose: never pick the colours by hand, or many channels end up with the same world."""
import colorsys, json, random, re, sys
from pathlib import Path

FILE = Path(__file__).resolve().parent.parent / 'channel' / 'look.json'


def roll(r=random.SystemRandom()):
    def c(h, s, l):
        return '#%02X%02X%02X' % tuple(round(x * 255) for x in colorsys.hls_to_rgb(h % 1, l, s))
    def hue(x=None):                                # no loud violet or pink on big surfaces
        x = (r.random() if x is None else x) % 1
        return x if x < 0.68 or x > 0.96 else 0.5 + (x - 0.68) * 0.5
    h, k = hue(), hue(r.uniform(0.08, 0.68))        # the rooms · the shop (no coral red: taken)
    a, b = hue(h + r.uniform(0.35, 0.65)), hue(k + r.uniform(0.35, 0.65))
    return {
        'wall': c(h, r.uniform(0.2, 0.38), r.uniform(0.4, 0.58)), 'trim': c(h, r.uniform(0.2, 0.38), r.uniform(0.22, 0.32)),
        'sofa': c(a, r.uniform(0.3, 0.48), r.uniform(0.36, 0.5)), 'curtain': c(a + r.uniform(-0.1, 0.1), r.uniform(0.3, 0.6), r.uniform(0.72, 0.82)),
        'rug': [c(a, 0.42, 0.34), c(a + r.choice([0.06, -0.06]), 0.4, 0.66)],
        'night': c(r.uniform(0.5, 0.85), r.uniform(0.28, 0.42), r.uniform(0.28, 0.36)), 'blanket': c(r.random(), 0.4, 0.45), 'dining': c(h + r.uniform(0.2, 0.8), r.uniform(0.3, 0.5), r.uniform(0.68, 0.78)),
        'store': c(k, r.uniform(0.35, 0.6), r.uniform(0.58, 0.72)), 'storeTrim': c(b, r.uniform(0.45, 0.65), r.uniform(0.28, 0.38)),
        'sign': c(hue(b + r.uniform(-0.06, 0.06)), r.uniform(0.5, 0.7), r.uniform(0.28, 0.4)), 'roof': r.choice(['#A04A38', '#3E5C8A', '#4A7A5A', '#8A8E92', '#7A4A6A', '#B0763A']),
        'front': r.choice(['hollowblock', 'brick', 'wood', 'tile']), 'awning': r.choice(['tin', 'cloth']),
        'houses': [c(r.random(), r.uniform(0.3, 0.55), r.uniform(0.68, 0.8)) for _ in range(3)],
    }


def test():
    looks = [roll() for _ in range(300)]
    for x in looks:
        flat = [x[k] for k in x if k not in ('front', 'awning', 'houses', 'rug')] + x['houses'] + x['rug']
        assert all(re.fullmatch(r'#[0-9A-F]{6}', v) for v in flat), x
    assert len({(x['wall'], x['store']) for x in looks}) == 300
    print('self-check ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['test']:
        test()
    elif FILE.exists() and sys.argv[1:] != ['new']:
        print(f'kept: {FILE}')
    else:
        FILE.parent.mkdir(exist_ok=True)
        FILE.write_text(json.dumps(roll(), indent=1), 'utf-8')
        print(f'made: {FILE}')
