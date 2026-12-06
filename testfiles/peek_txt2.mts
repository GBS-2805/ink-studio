import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/tmp/pen-text.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipThumbnail: true, skipCompositeImageData: true, skipLayerImageData: true });
for (const l of psd.children ?? []) {
  const vm: any = (l as any).vectorMask;
  if (vm?.paths?.length) {
    console.log('PATH', l.name, 'layer.transform', (l as any).transform);
    for (const sub of vm.paths.slice(0, 2)) {
      const knots = sub.knots || sub;
      const arr = Array.isArray(knots) ? knots : [];
      console.log('  sub open=', sub.open, 'n=', arr.length);
      for (const k of arr.slice(0, 4)) {
        console.log('   knot', JSON.stringify({ le: k.le && [k.le.x, k.le.y], pre: k.pre && [k.pre.x, k.pre.y], bto: k.bto && [k.bto.x, k.bto.y] }));
      }
    }
  }
}
