"""channel_look.py — rolls this channel's own colours and building style into channel/look.json (read by engine/make.mjs).

  python3 tools/channel_look.py         makes the look once; an existing look is kept (a channel keeps its world)
  python3 tools/channel_look.py new     rolls another one (only when the user asks)
  python3 tools/channel_look.py style 1            pick the people's style: 1, 2, 3 (assets/styles.jpg) or mix
  python3 tools/channel_look.py style torso=box head=tall line=thin finish=movie      mix the parts yourself, one or more
  python3 tools/channel_look.py test    self-check

Random on purpose: never pick the colours by hand, or many channels end up with the same world."""
import colorsys, json, random, re, sys
from pathlib import Path

FILE = Path(__file__).resolve().parent.parent / 'channel' / 'look.json'


TORSO, HEAD, FINISH = ('round', 'box', 'wide'), ('tall', 'square', 'jaw'), ('soft', 'bold', 'movie')
LINE = {'brown': {'w': 0.5, 'c': '#5B3426'}, 'bold': {'w': 1.1, 'c': '#16182E'}, 'thin': {'w': 0.3, 'c': '#1C0F12'}}
STYLES = {'1': ('round', 'tall', 'brown', 'soft'), '2': ('box', 'square', 'bold', 'bold'), '3': ('wide', 'jaw', 'thin', 'movie')}


def style(words, r=random.SystemRandom()):
    """['2'] | ['mix'] | ['torso=box', 'head=tall'] -> the keys look.json gets"""
    if words == ['mix'] or len(words) == 1 and words[0] in STYLES:
        t, h, l, f = STYLES.get(words[0]) or (r.choice(TORSO), r.choice(HEAD), r.choice(list(LINE)), r.choice(FINISH))
        return {'torso': t, 'skull': h, 'line': LINE[l], 'finish': f}
    out = {}
    for w in words:
        k, _, v = w.partition('=')
        allowed = {'torso': TORSO, 'head': HEAD, 'line': tuple(LINE), 'finish': FINISH}.get(k)
        if not allowed or v not in allowed:
            sys.exit(f'"{w}" is not a choice. Say 1, 2, 3 or mix, or: torso={"/".join(TORSO)} head={"/".join(HEAD)} line={"/".join(LINE)} finish={"/".join(FINISH)}')
        out['skull' if k == 'head' else k] = LINE[v] if k == 'line' else v
    if not out:
        sys.exit('say which style: 1, 2, 3 or mix')
    return out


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
    assert style(['2'])['torso'] == 'box' and style(['torso=wide', 'head=tall']) == {'torso': 'wide', 'skull': 'tall'}
    assert len({json.dumps(style(['mix'])) for _ in range(300)}) > 40
    for bad in (['4'], ['torso=egg'], []):
        try:
            style(bad)
        except SystemExit:
            continue
        raise AssertionError(bad)
    print('self-check ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['test']:
        test()
    elif FILE.exists() and not sys.argv[1:]:
        print(f'kept: {FILE}')
    elif sys.argv[1:] not in ([], ['new']) and sys.argv[1] != 'style':
        sys.exit(__doc__)
    elif sys.argv[1:2] == ['style']:
        new = style(sys.argv[2:])
        old = json.loads(FILE.read_text('utf-8')) if FILE.exists() else roll()
        FILE.parent.mkdir(exist_ok=True)
        FILE.write_text(json.dumps({**old, **new}, indent=1), 'utf-8')
        print('style: ' + ' · '.join(f'{k} {v}' for k, v in new.items() if k != 'line'))
    else:
        old = json.loads(FILE.read_text('utf-8')) if FILE.exists() else style(['mix'])   # new colours keep the people; a new channel starts with its own mix
        keep = {k: old[k] for k in ('torso', 'skull', 'line', 'finish') if k in old}
        FILE.parent.mkdir(exist_ok=True)
        FILE.write_text(json.dumps({**roll(), **keep}, indent=1), 'utf-8')
        print(f'made: {FILE}')
