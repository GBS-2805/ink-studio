import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
const { OPS } = pdfjs;
const data = new Uint8Array(fs.readFileSync('testfiles/sample.pdf'));
const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const nameOf = (fn) => Object.keys(OPS).find(k => OPS[k] === fn) || String(fn);
for (let i = 0; i < ops.fnArray.length; i++) {
  const name = nameOf(ops.fnArray[i]);
  if (name === 'constructPath') {
    const a = ops.argsArray[i];
    console.log('CP:', a.map(x => Array.isArray(x) ? `arr(${x.length})` : typeof x === 'object' ? `obj(${Object.keys(x).length})` : JSON.stringify(x)).join(' | '));
    console.log('  arg0:', JSON.stringify(a[0]));
    const coords = a[1];
    console.log('  arg1 first20:', JSON.stringify(Object.values ? Object.values(coords).slice(0,20) : coords));
    console.log('  arg2:', JSON.stringify(a[2]));
    break;
  }
}
// find fill-ish ops across file
const seen = new Set();
for (let i = 0; i < ops.fnArray.length; i++) seen.add(nameOf(ops.fnArray[i]));
console.log('ALL:', [...seen].join(','));
