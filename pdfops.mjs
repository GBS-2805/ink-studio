import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const data = new Uint8Array(await (await import('fs')).promises.readFile('testfiles/sample.pdf'));
const doc = await pdfjs.getDocument({ data, useWorkerFetch: false, isEvalSupported: false }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const { OPS } = pdfjs;
const used = {};
for (const fn of ops.fnArray) { const name = Object.keys(OPS).find(k => OPS[k] === fn); used[name] = (used[name]||0)+1; }
console.log(JSON.stringify(used, null, 1));
// dump first constructPath args sample
for (let i = 0; i < ops.fnArray.length; i++) {
  if (ops.fnArray[i] === OPS.constructPath) {
    console.log('constructPath args sample:', JSON.stringify(ops.argsArray[i]).slice(0, 400));
    break;
  }
}
