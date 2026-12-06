import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/tmp/pen-text.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipLayerImageData: true, skipThumbnail: true, skipCompositeImageData: true });
for (const l of psd.children ?? []) {
  if (l.text) {
    const st: any = l.text.style || {};
    console.log(JSON.stringify(l.name), 'text=', JSON.stringify(l.text.text?.slice(0,20)), 'fillColor=', JSON.stringify(st.fillColor), 'fontSize=', st.fontSize);
  }
}
