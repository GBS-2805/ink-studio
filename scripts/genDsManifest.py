#!/usr/bin/env python3
"""Bake the ds-assets svg/png index into src/data/dsAssets.json.

Reads the ds-assets repo's own manifest.json (path/bytes/width/height per
entry), keeps the bigger svg/png art, resolves a per-asset webp thumb where
the pack ships one (same basename, same dir), and emits a compact JSON the
Asset Yard panel imports at build time. Metadata only: no pixels are baked
into the lab bundle; previews stream from raw.githubusercontent on demand.

  python3 scripts/genDsManifest.py
"""
import json, urllib.request

MANIFEST = 'https://raw.githubusercontent.com/GBS-2805/ds-assets/main/manifest.json'
RAW = 'https://raw.githubusercontent.com/GBS-2805/ds-assets/main/'
OUT = 'data/dsAssets.json'

def enc(p):
    return RAW + urllib.parse.quote(p)

def seg(p, i):
    parts = p.split('/')
    return parts[i] if len(parts) > i else ''

req = urllib.request.Request(MANIFEST, headers={'User-Agent': 'ink-studio-lab'})
m = json.load(urllib.request.urlopen(req, timeout=60))
E = {e['path']: e for e in m['entries']}

bydir = {}
for p in E:
    if '/' not in p:
        continue
    d, b = p.rsplit('/', 1)
    bydir.setdefault(d, []).append(b)

out = []
for p, e in sorted(E.items()):
    low = p.lower()
    if not (low.endswith('.svg') or low.endswith('.png')):
        continue
    if '/' not in p:
        continue
    d, b = p.rsplit('/', 1)
    base = b.rsplit('.', 1)[0]
    ext = b.rsplit('.', 1)[-1].lower()
    thumb = None
    for w in bydir.get(d, []):
        if w.lower().endswith('.webp') and w.rsplit('.', 1)[0].lower() == base.lower():
            thumb = enc(d + '/' + w)
            break
    out.append({
        'id': 'ds-' + str(len(out)),
        'name': base.strip() or b,
        'type': seg(p, 0),
        'brand': seg(p, 1),
        'pack': seg(p, 2),
        'ext': ext,
        'w': e.get('width'),
        'h': e.get('height'),
        'bytes': e.get('bytes', 0),
        'url': enc(p),
        'thumb': thumb,
    })

json.dump({'source': 'GBS-2805/ds-assets', 'count': len(out), 'items': out},
          open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print('wrote', OUT, 'with', len(out), 'items')
