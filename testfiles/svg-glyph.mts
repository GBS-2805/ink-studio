import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
(globalThis as any).document = new DOMParser().parseFromString('<div></div>', 'text/html');
import fs from 'fs';
import { svgPathDToAnchors } from '../services/vectorExtract';
import { anchorsToPathD } from '../services/vectorMath';
import { uid } from '../services/utils';

const src = fs.readFileSync('/tmp/horizon_extract.svg', 'utf8');
const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
const els = [...doc.querySelectorAll('path')];
// "Investigati" text sits around x 140-290, y 275-305 in the 557.5x710.4 viewBox
const picks = els.filter(el => {
  const d = el.getAttribute('d') || '';
  const nums = (d.match(/[-+]?[0-9]*\.?[0-9]+/g) || []).map(Number);
  let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
  for (let k = (d[0] === 'M' ? 1 : 0); k + 1 < nums.length; k += 2) { /* rough */ }
  // use first M point as a proxy
  const m = d.match(/M\s*([-\d.]+)\s+([-\d.]+)/);
  if (!m) return false;
  const x = parseFloat(m[1]), y = parseFloat(m[2]);
  return x > 130 && x < 300 && y > 270 && y < 310;
});
console.log('candidates:', picks.length);
const el = picks[0];
const d = el.getAttribute('d') || '';
console.log('d length:', d.length, 'M count:', (d.match(/M/g)||[]).length);
const parsed = svgPathDToAnchors(d);
const outD = anchorsToPathD(parsed.anchors, parsed.closed, 0);
fs.writeFileSync('/tmp/svg_repro/glyph_pair.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 240" width="1000" height="240">
<rect width="1000" height="240" fill="#fff"/>
<g transform="translate(10,10) scale(2.4)" fill="#1b1b1b"><path d="${d}"/></g>
<g transform="translate(10,130) scale(2.4)" fill="#b3282d"><path d="${outD}"/></g>
<text x="12" y="26" font-size="14">source (top) / imported parse (bottom)</text>
</svg>`);
console.log('wrote glyph_pair.svg; closed:', parsed.closed, 'anchors:', parsed.anchors.length, 'gaps:', parsed.anchors.filter(a=>a.gap).length);
