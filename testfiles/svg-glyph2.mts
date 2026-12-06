import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
(globalThis as any).document = new DOMParser().parseFromString('<div></div>', 'text/html');
import fs from 'fs';
import { svgPathDToAnchors } from '../services/vectorExtract';
import { anchorsToPathD } from '../services/vectorMath';

const src = fs.readFileSync('/tmp/horizon_extract.svg', 'utf8');
const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
const els = [...doc.querySelectorAll('path')];
const picks = els.filter(el => {
  const d = el.getAttribute('d') || '';
  const m = d.match(/M\s*([-\d.]+)\s+([-\d.]+)/);
  if (!m) return false;
  const x = parseFloat(m[1]), y = parseFloat(m[2]);
  return x > 130 && x < 300 && y > 270 && y < 310;
});
// bbox from all numbers of each candidate, pick the widest (a word-like path)
let best: any = null, bestD = '';
for (const el of picks) {
  const d = el.getAttribute('d') || '';
  const nums = (d.match(/[-+]?[0-9]*\.?[0-9]+(?:[eE][-+]?[0-9]+)?/g) || []).map(Number);
  let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
  for (let k = 0; k + 1 < nums.length; k += 2) { mnx = Math.min(mnx, nums[k]); mxx = Math.max(mxx, nums[k]); mny = Math.min(mny, nums[k+1]); mxy = Math.max(mxy, nums[k+1]); }
  if (!best || (mxx - mnx) > (best.mxx - best.mnx)) { best = { mnx, mny, mxx, mxy, d }; bestD = d; }
}
console.log('bbox:', JSON.stringify(best));
const parsed = svgPathDToAnchors(bestD);
const outD = anchorsToPathD(parsed.anchors, parsed.closed, 0);
const w = best.mxx - best.mnx, h = best.mxy - best.mny;
console.log('w,h:', w.toFixed(1), h.toFixed(1), 'anchors:', parsed.anchors.length, 'closed:', parsed.closed);
fs.writeFileSync('/tmp/svg_repro/glyph_pair.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${best.mnx} ${best.mny - h*0.1} ${w} ${h*2.3}" width="900" height="${Math.round(900*2.3*h/w)}">
<rect x="${best.mnx}" y="${best.mny - h*0.1}" width="${w}" height="${h*2.3}" fill="#fff"/>
<path d="${bestD}" fill="#1b1b1b"/>
<g transform="translate(0,${h*1.25})"><path d="${outD}" fill="#b3282d"/></g>
</svg>`);
console.log('ok');
