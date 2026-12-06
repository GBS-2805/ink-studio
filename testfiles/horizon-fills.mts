import fs from 'fs';
import { extractSvgFromPdfBuffer } from '../services/vectorExtract';
const buf = fs.readFileSync('/workspace/HORIZON VECTOR PACK by sick again.ai');
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const r = await extractSvgFromPdfBuffer(ab as ArrayBuffer);
const fills = new Map<string, number>();
const re = /<path[^>]*?fill="([^"]*)"/g;
let m; let total = 0;
while ((m = re.exec(r.svg))) { fills.set(m[1], (fills.get(m[1]) || 0) + 1); total++; }
console.log('paths:', total);
console.log('top fills:', [...fills.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 12));
// sample d lengths
const ds = [...r.svg.matchAll(/<path[^>]*?d="([^"]*)"/g)].map(x=>x[1].length);
console.log('d count:', ds.length, 'd len min/med/max:', Math.min(...ds), ds.sort((a,b)=>ds[Math.floor(ds.length/2)]===undefined?0:a-b)[Math.floor(ds.length/2)], Math.max(...ds));
fs.writeFileSync('/tmp/horizon_extract.svg', r.svg);
