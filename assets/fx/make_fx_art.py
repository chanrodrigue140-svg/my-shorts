"""Flat paper FX art (owner 2026-11-30: "always put effects on things, like smokes when hammering"; "the bubble … why its 3d").
Drawn like the characters: flat fill + dark ink outline, transparent PNGs that blender/nexus/puffs.py puts on camera-facing cards.
Run: python3 assets/fx/make_fx_art.py"""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.dirname(os.path.abspath(__file__))
INK = (43, 30, 22, 255)


def blob(d, circles, fill, w, shade=None):
    for (x, y, r) in circles:                     # ink first (bigger), then the fill on top = one outline around the union
        d.ellipse((x - r - w, y - r - w, x + r + w, y + r + w), fill=INK)
    for (x, y, r) in circles:
        d.ellipse((x - r, y - r, x + r, y + r), fill=fill)
    if shade:                                      # a flat darker belly, inside the fill (cartoon shading)
        for (x, y, r) in circles:
            d.ellipse((x - r * 0.75, y - r * 0.2, x + r * 0.75, y + r * 0.95), fill=shade)
        for (x, y, r) in circles:
            d.ellipse((x - r * 0.8, y - r * 0.95, x + r * 0.7, y + r * 0.45), fill=fill)


def puff(name, fill, shade, seed, n=6):
    S = 512
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rr = random.Random(seed)
    cs = [(S / 2, S / 2 + 20, 120)]
    for k in range(n):
        a = 2 * math.pi * k / n + rr.uniform(-0.3, 0.3)
        cs.append((S / 2 + math.cos(a) * 105, S / 2 + 20 + math.sin(a) * 85, rr.uniform(62, 92)))
    blob(d, cs, fill, 12, shade)
    im.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, name + '.png'))


def parcel(d, x, y, w, h):
    d.rectangle((x - 7, y - 7, x + w + 7, y + h + 7), fill=INK)
    d.rectangle((x, y, x + w, y + h), fill=(196, 150, 96, 255))
    d.rectangle((x, y + h * 0.7, x + w, y + h), fill=(176, 130, 80, 255))          # flat shade
    d.rectangle((x + w * 0.46, y, x + w * 0.54, y + h), fill=(200, 22, 29, 255))   # the red string, both ways
    d.rectangle((x, y + h * 0.44, x + w, y + h * 0.52), fill=(200, 22, 29, 255))
    d.ellipse((x + w * 0.5 - 22, y - 26, x + w * 0.5 - 2, y + 4), fill=(200, 22, 29, 255), outline=INK, width=4)   # bow
    d.ellipse((x + w * 0.5 + 2, y - 26, x + w * 0.5 + 22, y + 4), fill=(200, 22, 29, 255), outline=INK, width=4)
    d.rectangle((x + w * 0.12, y + h * 0.1, x + w * 0.38, y + h * 0.36), fill=(243, 234, 211, 255))   # label
    d.rectangle((x + w * 0.66, y + h * 0.1, x + w * 0.84, y + h * 0.34), fill=(47, 110, 106, 255))    # stamp


def thought():
    W, H = 1024, 900
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy, ax, ay = 470, 360, 330, 230
    cs = [(cx, cy, 250), (cx - 120, cy + 10, 200), (cx + 120, cy + 10, 200)]
    for k in range(14):
        a = 2 * math.pi * k / 14
        cs.append((cx + math.cos(a) * ax, cy + math.sin(a) * ay, 95 + (k % 3) * 12))
    blob(d, cs, (255, 255, 255, 255), 14, None)
    for (x, y, r) in ((800, 690, 52), (895, 800, 32)):       # the trail down to his head (bottom right)
        blob(d, [(x, y, r)], (255, 255, 255, 255), 12, None)
    # the idea: a stack of parcels, a tall one on top (a whole bank, box by box)
    parcel(d, 190, 380, 270, 175)
    parcel(d, 490, 380, 270, 175)
    parcel(d, 340, 175, 270, 175)
    im.resize((W // 2, H // 2), Image.LANCZOS).save(os.path.join(OUT, 'thought_parcels.png'))


def stamp_revised():
    W, H = 900, 380
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    red = (196, 22, 32, 255)
    d.rounded_rectangle((14, 14, W - 14, H - 14), radius=26, outline=red, width=22)
    d.rounded_rectangle((52, 52, W - 52, H - 52), radius=14, outline=red, width=8)
    try:
        f = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 200)
    except OSError:
        f = ImageFont.load_default()
    t = 'REVISED'
    tw = d.textlength(t, font=f)
    d.text(((W - tw) / 2, 70), t, font=f, fill=red)
    # rubber-stamp ink: speckles + uneven pressure (the ink never prints solid)
    rr = random.Random(7)
    px = im.load()
    for _ in range(5000):
        x, y = rr.randrange(W), rr.randrange(H)
        if px[x, y][3]:
            r = rr.choice((1, 1, 1, 2))
            d.ellipse((x - r, y - r, x + r, y + r), fill=(0, 0, 0, 0))
    a = im.split()[3].filter(ImageFilter.GaussianBlur(0.8))
    grad = Image.linear_gradient('L').rotate(90).resize((W, H))
    a = Image.composite(a, a.point(lambda v: int(v * 0.72)), grad)
    im.putalpha(a)
    im.save(os.path.join(OUT, 'stamp_revised.png'))


if __name__ == '__main__':
    puff('puff_a', (241, 233, 214, 255), (220, 205, 176, 255), 1)
    puff('puff_b', (241, 233, 214, 255), (220, 205, 176, 255), 2, n=5)
    puff('puff_c', (241, 233, 214, 255), (220, 205, 176, 255), 3, n=7)
    puff('puff_brick', (222, 170, 132, 255), (196, 132, 98, 255), 4)
    puff('puff_wood', (226, 200, 160, 255), (198, 166, 120, 255), 5)
    puff('puff_smoke', (78, 74, 76, 255), (52, 48, 52, 255), 6)   # exhaust / black smoke (mailbank truck)
    thought()
    stamp_revised()
    print('fx art ->', OUT)
