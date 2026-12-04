import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
const { OPS } = pdfjs;
const data = new Uint8Array(fs.readFileSync('testfiles/make-pdf.pdf'));
const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const nameOf = (fn: number) => Object.keys(OPS).find(k => (OPS as Record<string, number>)[k] === fn) || String(fn);
const used: Record<string, number> = {};
for (const fn of ops.fnArray) { const n = nameOf(fn); used[n] = (used[n] || 0) + 1; }
console.log(JSON.stringify(used));
for (let i = 0; i < ops.fnArray.length; i++) {
  if (ops.fnArray[i] === OPS.constructPath) {
    console.log('CP args types:', ops.argsArray[i].map((x: unknown) => Array.isArray(x) ? `arr(${x.length})` : typeof x === 'object' && x !== null ? `obj(${Object.keys(x as object).length})` : JSON.stringify(x)).join(' | '));
    const a: unknown[] = ops.argsArray[i];
    console.log('arg1[0] sample:', JSON.stringify((a[1] as unknown[])?.[0]).slice(0, 200));
    break;
  }
}
