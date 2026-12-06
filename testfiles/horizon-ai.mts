import fs from 'fs';
import { extractSvgFromPdfBuffer } from '../services/vectorExtract';
const buf = fs.readFileSync('/workspace/HORIZON VECTOR PACK by sick again.ai');
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const r = await extractSvgFromPdfBuffer(ab as ArrayBuffer);
console.log('svg len:', r.svg.length, 'shapes:', r.shapeCount, 'skipped:', r.skipped.length);
console.log('skipped sample:', r.skipped.slice(0, 12));
console.log('svg head:', r.svg.slice(0, 500));
