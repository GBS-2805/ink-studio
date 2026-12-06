import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
(globalThis as any).document = new DOMParser().parseFromString('<div></div>', 'text/html');
import fs from 'fs';
import { svgPathDToAnchors } from '../services/vectorExtract';
import { anchorsToPathD } from '../services/vectorMath';

const src = fs.readFileSync('/tmp/horizon_extract.svg', 'utf8');
const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
const els = [...doc.querySelectorAll('path')];
// multi-subpath paths near the top (the DNA strand / SICKAGAIN logo zone)
const picks = els.filter(el => {
  const d = el.getAttribute('d') || '';
  return (d.match(/M/g) || []).length > 3;
});
console.log('multi-subpath candidates:', picks.length);
// pick one whose first M sits in the top band and that is word-like
let best: any = null;
for (const el of picks) {
  const d = el.getAttribute('d') || '';
  const m = d.match(/M\s*([-\d.]+)\s+([-\d.]+)/);
  if (!m) continue;
  const x = parseFloat(m[1]), y = parseFloat(m[2]);
  if (y > 20 && y < 130 && (d.match(/M/g) || []).length >= 4) { best = d; break; }
}
if (!best) { console.log('none in band; falling back to first'); best = picks[0].getAttribute('d'); }
const parsed = svgPathDToAnchors(best);
const outD = anchorsToPathD(parsed.anchors, parsed.closed, 0);
const nums = (best.match(/[-+]?[0-9]*\.?[0-9]+(?:[eE][-+]?[0-9]+)?/g) || []).map(Number);
let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
for (let k = 0; k + 1 < nums.length; k += 2) { mnx = Math.min(mnx, nums[k]); mxx = Math.max(mxx, nums[k]); mny = Math.min(mny, nums[k+1]); mxy = Math.max(mxy, nums[k+1]); }
console.log('bbox w,h:', (mxx-mnx).toFixed(1), (mxy-mny).toFixed(1), 'M count:', (best.match(/M/g)||[]).length, 'anchors:', parsed.anchors.length, 'gaps:', parsed.anchors.filter(a=>a.gap).length, 'closed:', parsed.closed);
fs.writeFileSync('/tmp/svg_repro/multi_pair.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mnx} ${mny} ${mxx-mnx} ${(mxy-mny)*2.15}" width="900" height="${Math.round(900*2.15*(mxy-mny)/(mxx-mnx))}">
<rect x="${mnx}" y="${mny}" width="${mxx-mnx}" height="${(mxy-mny)*2.15}" fill="#fff"/>
<path d="${best}" fill="#1b1b1b"/>
<g transform="translate(0,${(mxy-mny)*1.1})"><path d="${outD}" fill="#b3282d"/></g>
</svg>`);
console.log('ok');
