import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/workspace/psd_mixed.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipLayerImageData: true, skipThumbnail: true, skipCompositeImageData: true });
const walk = (layers: any[], d: number) => {
  if (!layers) return;
  for (const l of layers) {
    console.log(' '.repeat(d*2) + JSON.stringify(l.name) + (l.children ? ' [group]' : ''));
    walk(l.children, d + 1);
  }
};
console.log('children as-read:');
walk(psd.children, 1);
