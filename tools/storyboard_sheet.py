"""One numbered storyboard sheet from a stills folder.
usage: python3 tools/storyboard_sheet.py <stills dir> <scene start frames, comma list> [fps]"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont

d, starts = sys.argv[1], [int(x) for x in sys.argv[2].split(',')]
fps = int(sys.argv[3]) if len(sys.argv) > 3 else 30
fs = sorted(glob.glob(os.path.join(d, 's_*.jpg')))
assert fs, 'no s_*.jpg stills in ' + d
cols, w, h = 7, 240, 427
rows = -(-len(fs) // cols)
sheet = Image.new('RGB', (cols * w, rows * (h + 30)), 'white')
draw = ImageDraw.Draw(sheet)
font = None
for name in ('arialbd.ttf', 'DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):   # Windows, then Linux (cloud)
    try:
        font = ImageFont.truetype(name, 18); break
    except OSError:
        pass
font = font or ImageFont.load_default()
for i, f in enumerate(fs):
    fr = int(os.path.basename(f)[2:6])
    sc = sum(1 for s in starts if fr >= s)
    x, y = (i % cols) * w, (i // cols) * (h + 30)
    sheet.paste(Image.open(f).resize((w, h)), (x, y + 30))
    sec = fr // fps
    draw.text((x + 6, y + 5), f'{i + 1}. Scene {sc} · {sec // 60}:{sec % 60:02d}', fill='black', font=font)
out = os.path.join(d, 'storyboard.jpg')
sheet.save(out, quality=88)
print(out)
