#!/usr/bin/env python3
"""
polyhaven.py - search / inspect / download CC0 assets from Poly Haven (public API, no key, no login).

  python3 tools/polyhaven.py search textures --q brick            list ids (type: textures | models | hdris)
  python3 tools/polyhaven.py search models --cat furniture --q desk
  python3 tools/polyhaven.py info <id>                            files + sizes for 1k / 2k
  python3 tools/polyhaven.py get <id> [--res 1k] [--root dir]                  download into assets/polyhaven/<id>/ + LICENSE.json

Everything on Poly Haven is CC0 (public domain): no attribution needed. We still log source + author per asset.
Downloads are small by default (1k). Never put tokens in this file; Poly Haven needs none.
"""
import sys, json, os, urllib.request, urllib.parse

API = 'https://api.polyhaven.com'
UA = {'User-Agent': 'NexusPack-asset-tool/1.0'}
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'polyhaven')
if '--root' in sys.argv: ROOT = sys.argv[sys.argv.index('--root') + 1]   # e.g. engine/public/lib/polyhaven (three.js library)


def fetch(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        d = r.read()
    return d if binary else json.loads(d.decode('utf8'))


def arg(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def human(n):
    return f'{n / 1e6:.1f} MB' if n > 1e6 else f'{n / 1e3:.0f} KB'


def search():
    typ = sys.argv[2]
    q = (arg('--q') or '').lower()
    cat = arg('--cat')
    qs = {'t': typ}
    if cat:
        qs['c'] = cat
    data = fetch(f'{API}/assets?{urllib.parse.urlencode(qs)}')
    n = 0
    for k, v in data.items():
        hay = ' '.join([k, v.get('name', '')] + v.get('tags', []) + v.get('categories', [])).lower()
        if q and q not in hay:
            continue
        print(f"{k:34s} {v.get('name', ''):32s} {','.join(v.get('categories', []))[:40]}")
        n += 1
        if n >= int(arg('--n', 40)):
            break
    print(n, 'shown')


def pick_files(fid, res, typ=None):
    """-> list of (url, size, relative path) for one asset at the requested resolution."""
    files = fetch(f'{API}/files/{fid}')
    out = []
    if 'gltf' in files and typ != 1:   # model (type 2): gltf + its textures/bin
        g = files['gltf'][res]['gltf']
        out.append((g['url'], g.get('size', 0), os.path.basename(g['url'])))
        for rel, inc in g.get('include', {}).items():
            out.append((inc['url'], inc.get('size', 0), rel))
        return out
    if 'hdri' in files:
        h = files['hdri'][res]['hdr']
        return [(h['url'], h.get('size', 0), os.path.basename(h['url']))]
    for m in ('Diffuse', 'nor_gl', 'Rough', 'AO', 'Displacement'):   # texture maps (jpg)
        mp = files.get(m)
        if mp and res in mp:
            f = mp[res].get('jpg') or mp[res].get('png')
            if f:
                out.append((f['url'], f.get('size', 0), f'{fid}_{m}_{res}.' + f['url'].rsplit('.', 1)[-1]))
    return out


def info():
    fid = sys.argv[2]
    meta = fetch(f'{API}/info/{fid}')
    print(fid, '-', meta.get('name'), '| authors:', ','.join((meta.get('authors') or {}).keys()), '| cats:', ','.join(meta.get('categories', [])))
    for res in ('1k', '2k'):
        try:
            fl = pick_files(fid, res, meta.get('type'))
            print(f'  {res}: {len(fl)} files, {human(sum(s for _, s, _ in fl))}')
        except Exception as e:
            print(f'  {res}: n/a ({e})')


def get():
    fid = sys.argv[2]
    res = arg('--res', '1k')
    meta = fetch(f'{API}/info/{fid}')
    d = os.path.join(ROOT, fid)
    os.makedirs(d, exist_ok=True)
    fl = pick_files(fid, res, meta.get('type'))
    for url, size, rel in fl:
        p = os.path.join(d, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'wb') as f:
            f.write(fetch(url, binary=True))
        print('saved', rel, human(size))
    with open(os.path.join(d, 'LICENSE.json'), 'w', encoding='utf8') as f:
        json.dump({'id': fid, 'name': meta.get('name'), 'license': 'CC0', 'source': f'https://polyhaven.com/a/{fid}',
                   'authors': list((meta.get('authors') or {}).keys()), 'res': res}, f, indent=1)
    print('done ->', os.path.abspath(d))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    {'search': search, 'info': info, 'get': get}.get(cmd, lambda: print(__doc__))()
