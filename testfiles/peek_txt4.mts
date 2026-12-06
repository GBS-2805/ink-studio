import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/tmp/pen-text.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipThumbnail: true, skipCompositeImageData: true, skipLayerImageData: true });
for (const l of psd.children ?? []) {
  console.log(l.name, 'left', (l as any).left, 'top', (l as any).top, 'right', (l as any).right, 'bottom', (l as any).bottom, 'canvas?', !!(l as any).canvas, 'type', (l as any).type ?? typeof l);
}
