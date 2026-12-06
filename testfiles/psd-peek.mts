import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/workspace/ink-studio/test.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipLayerImageData: true, skipThumbnail: true, skipCompositeImageData: true });
console.log('canvas:', psd.width, 'x', psd.height);
const walk = (layers: any[], d: number) => {
  for (const l of layers) {
    const vmsk = l.vectorMask ? 'vmsk' : '    ';
    const px = l.canvas ? 'pix' : '   ';
    console.log(' '.repeat(d*2) + `${l.name} | ${l.layerType} | ${vmsk} ${px} | hidden:${l.hidden ? 1 : 0}`);
    if (l.children?.length) walk(l.children, d + 1);
  }
};
walk(psd.layers ?? [], 0);
console.log('text:', psd.layers?.filter(l => l.text?.text).length);
