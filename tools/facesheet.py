"""
facesheet.py — every character of a film in EVERY expression + talking mood, on one sheet (v6.1).
"when theres a facial expressions or actions, the props in their face is gone (that monocle when he laughs)".
Run it after the views pass and look at the sheet before any render: a face prop (monocle, glasses, mustache, beard,
scar, hat) must be there in all 19 faces, and every mouth must stay visible.

  python3 tools/facesheet.py blender/films/<name>_work         → <work>/facesheet/faces.jpg
"""
import json, os, subprocess, sys
from PIL import Image

EX = ['neutral', 'shocked', 'excited', 'confused', 'scared', 'smug', 'deadpan', 'thinking', 'laughing', 'panic',
      'proud', 'embarrassed', 'horrified', 'hyped', 'mindblow']
MOODS = ['calm', 'angry', 'laugh', 'shout']


def main(work):
    src = json.load(open(os.path.join(work, 'cast.json'), encoding='utf8'))
    beats = [{'f': i, 'a': 'idle', 'ex': e, 'tempo': 'snap'} for i, e in enumerate(EX)]
    n = len(EX)
    for j, m in enumerate(MOODS):
        beats.append({'f': n + j * 3, 'a': 'idle', 'ex': 'neutral', 'say': n + j * 3 + 2, 'mood': m, 'tempo': 'snap'})
    F = n + 3 * len(MOODS)
    chars = [{'id': c['id'], 'track': {'beats': beats}, 'palette': c.get('palette'), 'design': c.get('design'), 'outfit': c.get('outfit', 'none'),
              'clean': c.get('clean', True), 'views': [[1, 0, 0, 0]] * F, 'tOffset': 0}
             for c in src['characters'] if not c.get('animal') and not c.get('skipCards')]
    out = os.path.join(work, 'facesheet')
    os.makedirs(out, exist_ok=True)
    json.dump({'frames': F, 'characters': chars}, open(os.path.join(out, 'cast.json'), 'w'))
    eng = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine')
    subprocess.run(['node', 'scripts/cards.mjs', out], cwd=eng, check=True, shell=(os.name == 'nt'))
    idx = list(range(n)) + [n + j * 3 + 1 for j in range(len(MOODS))]
    W, H = 150, 141
    sheet = Image.new('RGB', (W * len(idx), H * len(chars)), (150, 190, 150))
    for r, c in enumerate(chars):
        d = os.path.join(out, 'cards', c['id'])
        fs = sorted(f for f in os.listdir(d) if f.endswith('.png'))
        for k, i in enumerate(idx):
            im = Image.open(os.path.join(d, fs[i])).crop((470, 560, 1130, 1180)).resize((W, H))
            sheet.paste(im, (k * W, r * H), im)
    p = os.path.join(out, 'faces.jpg')
    sheet.save(p, quality=90)
    print(f'FACESHEET {len(chars)} character(s) x {len(idx)} faces → {p}')


if __name__ == '__main__':
    main(sys.argv[1])
