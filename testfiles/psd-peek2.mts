import fs from 'fs';
import { readPsd } from 'ag-psd';
for (const f of ['vector-mask.psd', 'pen-text.psd']) {
  const buf = fs.readFileSync('/tmp/' + f);
  const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipLayerImageData: true, skipThumbnail: true, skipCompositeImageData: true });
  console.log('==', f, psd.width + 'x' + psd.height);
  const walk = (layers: any[], d: number) => {
    for (const l of layers ?? []) {
      const vmsk = l.vectorMask ? 'vmsk(' + (l.vectorMask.paths?.length ?? 0) + ' paths)' : '';
      console.log(' '.repeat(d*2) + `${l.name} | ${l.layerType} | ${vmsk}`);
      if (l.children?.length) walk(l.children, d + 1);
    }
  };
  walk(psd.layers, 0);
}
