"""make_zips.py — build both products from this one folder.

  python3 tools/make_zips.py [out_dir]      (Windows: py -3.13; default out_dir = the folder above the pack)

  ShortsPack-v1-phone.zip : the pack as it is (cloud session, no graphics card, plain words)
  ShortsPack-v2-pc.zip    : the same pack with editions/v2-pc/ laid over it (Windows PC + graphics card, phone by Remote Control)

Never shipped: node_modules, out, __pycache__, editions/, engine/.gl, the other edition's setup script.
"""
import os, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(ROOT)
SKIP_DIRS = {'node_modules', 'out', '__pycache__', '.bundle', 'editions', '.git'}
SKIP_FILES = {os.path.join('engine', '.gl')}
TOP = 'ShortsPack'


def files(base):
    for d, ds, fs in os.walk(base):
        ds[:] = [x for x in ds if x not in SKIP_DIRS]
        for f in fs:
            p = os.path.join(d, f)
            rel = os.path.relpath(p, base)
            if rel not in SKIP_FILES:
                yield rel, p


def build(name, overlay=None, drop=(), extra=None):
    chosen = dict(files(ROOT))
    if overlay:
        chosen.update(dict(files(overlay)))   # the edition's own files replace the base ones
    for d in drop:
        chosen.pop(d, None)
    path = os.path.join(OUT, name)
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        for rel in sorted(chosen):
            z.write(chosen[rel], f'{TOP}/{rel}'.replace(os.sep, '/'))
        for rel, text in (extra or {}).items():
            z.writestr(f'{TOP}/{rel}', text); chosen[rel] = None
    print(f'{name}: {len(chosen)} files, {os.path.getsize(path) / 1e6:.1f} MB')
    return chosen


# v1 also runs on any computer without a graphics card: it gets the Windows setup too, always drawing on the processor (v1 quality)
ps1 = open(os.path.join(ROOT, 'editions', 'v2-pc', 'setup', 'setup.ps1'), encoding='utf8').read()
ps1_v1 = ps1.replace("$(if ($script:hasGpu) { 'angle' } else { 'swangle' })", "'swangle'").replace('ShortsPack v2 setup (PC + phone', 'ShortsPack v1 setup on a computer (no graphics card needed')    .replace('(v2 quality)', '(v1 draws on the processor; the v2 pack uses this card)').replace('No graphics card found: videos render on the processor (v1 phone quality, slower).', 'No graphics card needed: v1 draws on the processor.')
assert ps1_v1 != ps1 and "'angle'" not in ps1_v1.split('.gl')[-1]
v1 = build('ShortsPack-v1-phone.zip', extra={'setup/setup-windows.ps1': ps1_v1})
v2 = build('ShortsPack-v2-pc.zip', os.path.join(ROOT, 'editions', 'v2-pc'), drop=[os.path.join('setup', 'setup.sh')])
# self-check: each edition carries its own setup and guide
assert os.path.join('setup', 'setup.sh') in v1 and os.path.join('setup', 'setup.ps1') not in v1 and 'setup/setup-windows.ps1' in v1
assert os.path.join('setup', 'setup.ps1') in v2 and os.path.join('setup', 'setup.sh') not in v2
assert 'v2' in open(v2['CLAUDE.md'], encoding='utf8').read().splitlines()[0]
