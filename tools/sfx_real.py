"""sfx_real.py — REAL recorded sound effects.

Source: BigSoundBank.com (Joseph Sardin), CC0 / public domain — free for monetized YouTube, no credit needed,
no Content ID claims.

  python3 tools/sfx_real.py            cut the missing sounds from assets/sfx-real/src/ → engine/public/sfx-real/<key>.wav

mix_sfx.py uses engine/public/sfx-real/<key>.wav when it exists, else the synth. Add a sound = one CATALOG line
(key: (BigSoundBank page slug, start s, length s)); search https://bigsoundbank.com/search?q=<word>.
"""
import os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'sfx-real', 'src')
OUT = os.path.join(ROOT, 'engine', 'public', 'sfx-real')

CATALOG = {
    'clang':      ('automatic-hatch-opening-s1803', 0.0, 2.5),   # a MACHINE hatch: never a house door, gate or hand-lifted shutter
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
    'bang':       ('door-slamming-3-s1339', 0.0, 0.8),           # a hard door slam
    'thunder':    ('thunder-2-s3113', 0.70, 4.0),                # one thunderclap
    'horn':       ('truck-horn-s2721', 0.0, 0.95),               # one truck horn blast
    'paper':      ('ball-paper-2-s1221', 0.22, 1.1),             # paper handled or crumpled
}


def fetch(slug):
    dst = os.path.join(SRC, f'{slug}.mp3')
    if not os.path.exists(dst):   # since 2026 the site's robots.txt closes its audio files to every robot, AI included
        raise SystemExit(f'{slug}: not on disk. A person downloads it at https://bigsoundbank.com/{slug}.html '
                         f'(check that the page says CC0) and saves it as {dst}')
    return dst


def cut(src, key, start, length, out=OUT):
    dst = os.path.join(out, f'{key}.wav')
    fade = 1.2 if length >= 3 else min(0.25, length * 0.3)   # long sounds leave gently
    af = (f'atrim={start}:{start + length},asetpts=PTS-STARTPTS,highpass=f=40,'
          f'afade=t=out:st={max(0, length - fade)}:d={fade},loudnorm=I=-20:TP=-2')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', dst], check=True)
    return dst


if __name__ == '__main__':
    os.makedirs(SRC, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    for key, (slug, st, ln) in CATALOG.items():
        if os.path.exists(os.path.join(OUT, f'{key}.wav')):
            continue   # changed a cut? delete its wav first
        print(key, '<-', slug, '->', cut(fetch(slug), key, st, ln))
