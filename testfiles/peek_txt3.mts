import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/tmp/pen-text.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipThumbnail: true, skipCompositeImageData: true, skipLayerImageData: true });
for (const l of psd.children ?? []) {
  const o = (l as any).opacity, fill = (l as any).vectorFill;
  console.log(l.name, 'opacity', o, 'hidden', (l as any).hidden, 'vectorFill', fill && JSON.stringify(fill.color), 'text?', !!(l as any).text);
}
