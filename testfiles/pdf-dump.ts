import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
const { OPS } = pdfjs;
const data = new Uint8Array(fs.readFileSync('testfiles/make-pdf.pdf'));
const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const nameOf = (fn: number) => Object.keys(OPS).find(k => (OPS as Record<string, number>)[k] === fn) || String(fn);
for (let i = 0; i < Math.min(ops.fnArray.length, 40); i++) {
  console.log(i, nameOf(ops.fnArray[i]), JSON.stringify(ops.argsArray[i]).slice(0, 110));
}
