import fs from 'fs';
import { extractSvgFromPdfBuffer, svgPathDToAnchors } from '../services/vectorExtract';
const buf = fs.readFileSync('/workspace/HORIZON VECTOR PACK by sick again.ai');
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const r = await extractSvgFromPdfBuffer(ab as ArrayBuffer);
const ds = [...r.svg.matchAll(/<path[^>]*?d="([^"]*)"/g)].map(m => m[1]);
let bad = 0, total = 0, maxAbs = 0;
for (const d of ds) {
  const parsed = svgPathDToAnchors(d);
  if (parsed.anchors.length < 2) continue;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const a of parsed.anchors) { minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x); minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y); }
  const x = Math.floor(minX), y = Math.floor(minY);
  const w = Math.max(12, Math.ceil(maxX - minX)), h = Math.max(12, Math.ceil(maxY - minY));
  for (const a of parsed.anchors) {
    a.x -= x; a.y -= y; a.inX -= x; a.inY -= y; a.outX -= x; a.outY -= y;
    total++;
    for (const v of [a.x, a.y, a.inX, a.inY, a.outX, a.outY]) {
      if (!Number.isFinite(v)) { bad++; break; }
      maxAbs = Math.max(maxAbs, Math.abs(v) - Math.max(w, h));
    }
  }
}
console.log('anchors:', total, 'nonfinite:', bad, 'max overflow beyond box:', Math.round(maxAbs));
