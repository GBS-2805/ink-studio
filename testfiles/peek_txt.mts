import fs from 'fs';
import { readPsd } from 'ag-psd';
const buf = fs.readFileSync('/tmp/pen-text.psd');
const psd = readPsd(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, { skipThumbnail: true, skipCompositeImageData: true, skipLayerImageData: true });
console.log('canvas', psd.width, psd.height);
for (const l of psd.children ?? []) {
  const t: any = (l as any).text;
  if (t) {
    console.log('TEXT', l.name, 'left', t.left, 'top', t.top, 'right', t.right, 'bottom', t.bottom, 'fontSize', t.style?.fontSize, 'transform', t.transform);
  } else if ((l as any).vectorMask?.paths?.length) {
    const pts = (l as any).vectorMask.paths.flatMap((s: any) => [s.le, s.pre, s.bto]).filter(Boolean);
    const xs = pts.map((p: any) => p.x), ys = pts.map((p: any) => p.y);
    console.log('PATH', l.name, 'x', Math.min(...xs).toFixed(1), '..', Math.max(...xs).toFixed(1), 'y', Math.min(...ys).toFixed(1), '..', Math.max(...ys).toFixed(1));
    console.log('  layerTransform', (l as any).transform);
  }
}
