"""sfx_own.py: the user's OWN sounds (a library they downloaded, or files they sent). They live in channel/sounds/, so a pack update never touches them.

  python3 tools/sfx_own.py library <folder>                   remember where the user's sound library is on this computer
  python3 tools/sfx_own.py find <word> [word ...]              files in the library whose folder or file name has all the words
  python3 tools/sfx_own.py add <file> <name> [start length]    cut it (seconds) into channel/sounds/<name>.wav; then use "sfx": "<name>"

(Windows: py -3.13.) mix_sfx.py looks in channel/sounds/ first, so a user's "coin" replaces the built-in "coin".
"""
import os, re, subprocess, sys

import numpy as np

from sfx_real import ROOT, cut

OWN = os.path.join(ROOT, 'channel', 'sounds')
LIB = os.path.join(OWN, 'library.txt')
AUDIO = ('.wav', '.mp3', '.ogg', '.flac', '.aif', '.aiff', '.m4a')


def find(folder, words):
    for d, _, fs in os.walk(folder):
        for f in fs:
            p = os.path.join(d, f)
            if f.lower().endswith(AUDIO) and not f.startswith('._') and all(w.lower() in os.path.relpath(p, folder).lower() for w in words):
                yield p


def seconds(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def noise_gap(path):
    """dB between the loudest and the quietest 50 ms: small = a hissy recording, or a sound that never stops (rain, a motor)"""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '44100', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16) / 32768
    a = a[:len(a) // 2205 * 2205].reshape(-1, 2205)
    if not len(a):
        raise SystemExit(f'{path}: no sound in it')
    db = 20 * np.log10(np.sqrt((a ** 2).mean(1)) + 1e-5)
    return db.max() - np.percentile(db, 5)


def add(src, name, start=0.0, length=None):
    if not re.fullmatch(r'[a-z0-9_]+', name):
        raise SystemExit('name: small letters, numbers and _ only (for example roll_up_gate)')
    total = seconds(src)
    length = min(length or total, total - start)
    if length <= 0:
        raise SystemExit(f'{src}: nothing to cut (the file is {total:.1f} s long)')
    gap = noise_gap(src)
    os.makedirs(OWN, exist_ok=True)
    out = cut(src, name, start, length, OWN)
    with open(os.path.join(OWN, 'SOURCES.md'), 'a', encoding='utf-8') as f:
        f.write(f'- `{name}`: {os.path.basename(src)}, {start:g} s + {length:g} s\n')
    print(f'{name}: {length:.1f} s -> {os.path.relpath(out, ROOT)}')
    if gap < 25:
        print(f'WARNING only {gap:.0f} dB between the sound and its background: noisy recording. Fine for rain or a motor; for a single hit pick a cleaner one')


if __name__ == '__main__':
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 2 else ('', [])
    if cmd == 'library':
        if not any(find(args[0], [])):
            raise SystemExit(f'{args[0]}: no sound files in there (unzip the downloads first)')
        os.makedirs(OWN, exist_ok=True)
        open(LIB, 'w', encoding='utf-8').write(os.path.abspath(args[0]))
        print('library saved:', sum(1 for _ in find(args[0], [])), 'sounds')
    elif cmd == 'find':
        if not os.path.exists(LIB):
            raise SystemExit('no library yet: .claude/commands/sounds.md')
        hits = sorted(find(open(LIB, encoding='utf-8').read().strip(), args))
        for p in hits[:40]:
            print(f'{seconds(p):6.1f} s  {p}')
        print(len(hits), 'found' + (', first 40 shown: add a word' if len(hits) > 40 else ''))
    elif cmd == 'add' and len(args) in (2, 4):
        add(args[0], args[1], *map(float, args[2:]))
    else:
        raise SystemExit(__doc__)
