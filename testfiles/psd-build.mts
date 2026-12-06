import fs from 'fs';
import { writePsd } from 'ag-psd';
const mk = (name: string, x0: number, y0: number, x1: number, y1: number, fill?: any, stroke?: any) => ({
  name, left: x0, top: y0, right: x1, bottom: y1,
  vectorMask: { paths: [{ open: false as const, fillRule: 'even-odd' as const, knots: [
    { linked: true, points: [x0, y1, x0, y0, x0, y0] },
    { linked: true, points: [x1, y0, x1, y1, x1, y1] },
  ] }] },
  ...(fill ? { vectorFill: fill } : {}),
  ...(stroke ? { vectorStroke: stroke } : {}),
});
const buf = Buffer.from(writePsd({
  width: 420, height: 300,
  children: [
    mk('top-red', 20, 20, 140, 140, { type: 'color', color: { r: 220, g: 60, b: 80 } }),
    mk('mid-blue', 90, 90, 240, 200, { type: 'color', color: { r: 60, g: 90, b: 220 } }),
    mk('stroke-only', 260, 30, 400, 180, undefined, { strokeEnabled: true, fillEnabled: false, content: { type: 'color', color: { r: 245, g: 240, b: 230 } }, lineWidth: { units: 'Pixels', value: 8 } }),
    { name: 'group', children: [mk('nested-green', 300, 220, 400, 280, { type: 'color', color: { r: 50, g: 190, b: 110 } })] },
  ],
}) as ArrayBuffer);
fs.writeFileSync('/workspace/psd_mixed.psd', buf);
console.log('wrote /workspace/psd_mixed.psd', buf.length, 'bytes');
