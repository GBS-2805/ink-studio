import fs from 'fs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const buf = fs.readFileSync('/workspace/HORIZON VECTOR PACK by sick again.ai');
const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: false, disableFontFace: true }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const names = Object.fromEntries(Object.entries((pdfjs as any).OPS).map(([k,v])=>[v,k]));
const counts = new Map<string, number>();
for (const fn of ops.fnArray) { const n = names[fn] || String(fn); counts.set(n, (counts.get(n)||0)+1); }
const interesting = [...counts.entries()].filter(([n])=>/color|Fill|Stroke|shade|shading|pattern|CS|sc/i.test(n)).sort((a,b)=>b[1]-a[1]);
console.log(interesting.map(([n,c])=>`${n}:${c}`).join(' '));
