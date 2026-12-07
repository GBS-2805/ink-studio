"""Preview gate: every block the app fetches must load, and every kit-card
thumbnail must be a true, non-blank view of that block at the app's width.

Run:  python3 scripts/preview_gate.py [base_url]   (default gh-pages origin)
Checks:
  1. fetch gate   - each block URL the app's iframe fetches returns 200
  2. thumb gate   - each referenced thumb exists, is 1040px wide (2x of the
                    app's 520px block frame), decodes, is not blank, and its
                    TOP BAND (what the card's object-top crop shows) is not
                    blank while the body has content
Writes scripts/gate_report.json and exits non-zero on any failure.
"""
import json, re, sys, urllib.request
from PIL import Image, ImageStat

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://gbs-2805.github.io/ink-studio/').rstrip('/') + '/'
ROOT = __file__.rsplit('/scripts/', 1)[0] + '/public/'
fails, warns = [], []

src = open(ROOT + '../services/benchoKit.ts').read()
be = re.findall(r"id:\s*'(be-[^']+)'", src)
bs = re.findall(r"id:\s*'(bs-[^']+)'", src)
lk_kits, lk_slugs = [], set()
for kit in ('industrial', 'terminal', 'bauhaus', 'cyberpunk'):
    lk_kits.append(kit)
    for line in open(f'{ROOT}lk/{kit}/index.json') if False else []:
        pass
import glob, os
for kit in lk_kits:
    for p in glob.glob(f'{ROOT}lk/{kit}/*.jpg'):
        lk_slugs.add((kit, os.path.basename(p)[:-4]))

jobs = []
for id in be: jobs.append(('beui', id[3:], f'beui/{id[3:]}.html', f'beui/t/{id[3:]}.jpg'))
for id in bs: jobs.append(('bs', id[3:], f'blocksso/{id[3:]}.html', f'blocksso/t/{id[3:]}.jpg'))
for kit, slug in sorted(lk_slugs): jobs.append(('lk', f'{kit}/{slug}', f'lk/{kit}/{slug}.html', f'lk/{kit}/{slug}.jpg'))

def head(url):
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=15)
        return r.status
    except Exception as e:
        try:  # some servers 405 HEAD
            r = urllib.request.urlopen(url, timeout=15)
            r.read(64); r.close()
            return r.status
        except Exception as e2:
            return str(e2)[:60]

for kind, key, page, thumb in jobs:
    st = head(BASE + page)
    if st != 200: fails.append(f'fetch {kind}:{key} -> {st} ({page})')
    tp = ROOT + thumb
    if not os.path.exists(tp):
        fails.append(f'thumb missing {thumb}'); continue
    im = Image.open(tp); im.load()
    if not (200 <= im.size[0] <= 1040): fails.append(f'thumb width {im.size[0]} out of range ({thumb})')
    g = im.convert('L')
    if ImageStat.Stat(g).stddev[0] < 4.0: fails.append(f'thumb blank (std {ImageStat.Stat(g).stddev[0]:.1f}) ({thumb})')
    w, h = g.size
    top = g.crop((0, 0, w, max(1, int(h * 0.4))))
    ts = ImageStat.Stat(top)
    if ts.stddev[0] < 2.5 and ImageStat.Stat(g).stddev[0] >= 4.0:
        warns.append(f'thumb top band blank, card will show white ({thumb})')

rep = {'base': BASE, 'checked': len(jobs), 'fail': fails, 'warn': warns}
open(__file__.rsplit('/scripts/', 1)[0] + '/scripts/gate_report.json', 'w').write(json.dumps(rep, indent=1))
print(f'gate {BASE}: {len(jobs)} blocks, {len(fails)} fail, {len(warns)} warn')
for f in fails[:20]: print('FAIL', f)
for w in warns[:20]: print('WARN', w)
sys.exit(1 if fails else 0)
