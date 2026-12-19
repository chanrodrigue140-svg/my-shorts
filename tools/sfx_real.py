"""sfx_real.py — REAL recorded sound effects.

Source: BigSoundBank.com (Joseph Sardin), CC0 / public domain — free for monetized YouTube, no credit needed,
no Content ID claims. Every sound page is checked for "CC0" before its file is used.

  python3 tools/sfx_real.py            download missing sounds → assets/sfx-real/src/, cut → engine/public/sfx-real/<key>.wav

mix_sfx.py uses engine/public/sfx-real/<key>.wav when it exists, else the synth. Add a sound = one CATALOG line
(key: (BigSoundBank page slug, start s, length s)); search https://bigsoundbank.com/search?q=<word>.
"""
import os, re, subprocess, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'sfx-real', 'src')
OUT = os.path.join(ROOT, 'engine', 'public', 'sfx-real')
UA = {'User-Agent': 'Mozilla/5.0 (NexusPack sfx)'}

CATALOG = {
    'clang':      ('automatic-hatch-opening-s1803', 0.0, 2.5),   # metal hatch / bomb doors
    'whoosh':     ('whoosh-1-s0572', 0.08, 0.6),
    'fwump':      ('flag-1-s1787', 0.2, 0.9),                    # cloth snapping open = canopy
    'squeak':     ('cleaning-glass-s0689', 0.13, 0.8),            # face/hand on glass
    'cheer':      ('shouts-and-applauses-of-teens-1-s0236', 0.0, 3.2),
    'clink':      ('cup-on-a-table-s0627', 0.25, 0.8),
    'thud':       ('body-fall-1-s2452', 0.08, 0.9),
    'jingle':     ('bells-of-santa-claus-s0585', 0.0, 2.0),
    'creak':      ('creaking-door-2-s3205', 0.2, 1.6),
    'clack':      ('industrial-switch-1-s3061', 0.0, 0.7),       # lever
    'splash':     ('splash-big-1-s1519', 0.15, 1.8),
    'rattle':     ('medium-chain-1-s0360', 0.15, 1.5),
    'crinkle':    ('ball-paper-1-s1220', 0.1, 1.2),
    # 2026-12-07 for a door
    'ding':       ('counter-bell-s0479', 0.03, 1.4),             # "Ting!"
    'message':    ('message-1-s1111', 0.0, 1.2),                 # a chat message arrives
    'coins':      ('coins-1-s0193', 1.95, 1.0),                  # money comes in
    'coin':       ('coin-in-cup-1-s0339', 0.06, 0.75),
    'taps':       ('finger-on-smartphone-s2650', 1.6, 1.1),      # typing on a phone
    'rewind':     ('vcr-rewind-s2693', 9.0, 1.6),
    'door_shut':  ('apartment-door-closing-1-s1704', 2.64, 0.6), # only the thud, no creak
    'bill1':      ('closed-book-1-s1410', 0.41, 0.35),           # something flat lands on a pile (rotate 1-2-3)
    'bill2':      ('closed-book-2-s1411', 0.28, 0.35),
    'bill3':      ('closed-book-3-s1412', 0.26, 0.35),
    'applause':   ('applause-150-people-s0019', 1.2, 4.2),
    'plane_pass': ('airplane-pass-1-s3004', 0.6, 6.0),           # low flyover
}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()


def fetch(slug):
    sid = re.search(r'-s(\d+)$', slug).group(1)
    dst = os.path.join(SRC, f'{slug}.mp3')
    if os.path.exists(dst):
        return dst
    page = get(f'https://bigsoundbank.com/{slug}.html').decode('utf-8', 'ignore')
    if 'CC0' not in page:
        raise SystemExit(f'{slug}: page does not say CC0 — not used')
    data = get(f'https://bigsoundbank.com/UPLOAD/mp3/{sid}.mp3')
    open(dst, 'wb').write(data)
    time.sleep(1)
    return dst


def cut(src, key, start, length):
    dst = os.path.join(OUT, f'{key}.wav')
    fade = 1.2 if length >= 3 else min(0.25, length * 0.3)   # long sounds leave gently
    af = (f'atrim={start}:{start + length},asetpts=PTS-STARTPTS,highpass=f=40,'
          f'afade=t=out:st={max(0, length - fade)}:d={fade},loudnorm=I=-20:TP=-2')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', dst], check=True)
    return dst


if __name__ == '__main__':
    os.makedirs(SRC, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    for key, (slug, st, ln) in CATALOG.items():
        print(key, '<-', slug, '->', cut(fetch(slug), key, st, ln))
