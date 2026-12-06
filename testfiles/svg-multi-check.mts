import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
(globalThis as any).document = new DOMParser().parseFromString('<div></div>', 'text/html');
import fs from 'fs';
import { svgPathDToAnchors } from '../services/vectorExtract';
import { anchorsToPathD } from '../services/vectorMath';

const src = fs.readFileSync('/tmp/horizon_extract.svg', 'utf8');
const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
const els = [...doc.querySelectorAll('path')];
let badCount = 0, worst: any = null, worstDelta = 0;
let checked = 0;
for (const el of els) {
  const d = el.getAttribute('d') || '';
  const mCount = (d.match(/M/g) || []).length;
  if (mCount <= 1) continue;
  checked++;
  const parsed = svgPathDToAnchors(d);
  const outD = anchorsToPathD(parsed.anchors, parsed.closed, 0);
  // structural compare: segment commands
  const segsSrc = (d.match(/[CLL]/g) || []).length;
  const segsOut = (outD.match(/[CL]/g) || []).length;
  const mSrc = mCount;
  const mOut = (outD.match(/M/g) || []).length;
  if (segsSrc !== segsOut || mSrc !== mOut) {
    badCount++;
    const delta = Math.abs(segsSrc - segsOut) + Math.abs(mSrc - mOut);
    if (delta > worstDelta) { worstDelta = delta; worst = { d, outD, segsSrc, segsOut, mSrc, mOut }; }
  }
}
console.log('multi-subpath checked:', checked, 'structurally mismatched:', badCount);
if (worst) {
  console.log('worst: src segs', worst.segsSrc, 'out segs', worst.segsOut, 'src M', worst.mSrc, 'out M', worst.mOut);
  console.log('src d head:', worst.d.slice(0, 200));
  console.log('out d head:', worst.outD.slice(0, 200));
  fs.writeFileSync('/tmp/svg_repro/worst_src_d.txt', worst.d);
  fs.writeFileSync('/tmp/svg_repro/worst_out_d.txt', worst.outD);
}
