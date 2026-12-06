import fs from 'fs';
import { readPsd } from 'ag-psd';
for (const f of ['vector-mask.psd', 'pen-text.psd']) {
  const buf = fs.readFileSync('/tmp/' + f);
  const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipLayerImageData: true, skipThumbnail: true, skipCompositeImageData: true });
  console.log('==', f, psd.width + 'x' + psd.height);
  const walk = (layers: any[], d: number) => {
    if (!layers) return;
    for (const l of layers) {
      const vmsk = l.vectorMask ? `vmsk(${l.vectorMask.paths?.length ?? 0}p)` : '';
      console.log(' '.repeat(d*2) + `[${l.layerType}] ${JSON.stringify(l.name)} ${vmsk}`);
      walk(l.children, d + 1);
    }
  };
  walk(psd.children, 1);
}
