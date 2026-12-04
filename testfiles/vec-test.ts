import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
import { extractSvgFromAiPostscript, pdfOpsToSvg, svgPathDToAnchors } from '../services/vectorExtract';

// 1) legacy .ai
const aiText = fs.readFileSync('/workspace/y2kcoll-x/y2kcoll-pngs-c/Free Pack/1.ai', 'utf8');
const ai = extractSvgFromAiPostscript(aiText);
console.log('AI shapes:', ai.shapeCount, 'skipped:', ai.skipped.slice(0, 8), 'svg len:', ai.svg?.length);
if (ai.svg) fs.writeFileSync('testfiles/ai1-extracted.svg', ai.svg);

// 2) PDF ops
const { OPS } = pdfjs;
const named: Record<string, number> = {};
for (const k of Object.keys(OPS)) named[k] = (OPS as Record<string, number>)[k];
const data = new Uint8Array(fs.readFileSync('testfiles/sample.pdf'));
const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const pv = pdfOpsToSvg(ops.fnArray, ops.argsArray, named);
console.log('PDF shapes:', pv.shapeCount, 'skipped:', pv.skipped);

// 3) d -> anchors
const r = svgPathDToAnchors('M 10 10 C 40 10 60 40 50 60 L 10 60 Z M 100 100 L 120 100 L 120 120 Z');
console.log('anchors:', r.anchors.length, 'closed:', r.closed,
  'a0:', JSON.stringify(r.anchors[0]),
  'a1 handles:', r.anchors[1].inX, r.anchors[1].inY, r.anchors[1].outX, r.anchors[1].outY,
  'gap on a3:', r.anchors[3]?.gap);
console.log('rel test:', JSON.stringify(svgPathDToAnchors('m 10 10 l 5 0 l 0 5 z').anchors.map(a => [a.x, a.y])));
