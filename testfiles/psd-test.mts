// Node test for services/psdImport.ts
(globalThis as any).document = { createElement: () => { throw new Error('no canvas in node test'); } };
const agpsd = await import('ag-psd');
const { tryPsdLayerImport } = await import('../services/psdImport');
const fs = await import('fs');

function fakeFile(name: string, buf: Buffer): File {
  return new File([buf], name) as File;
}

// --- Test 1: the vector roundtrip PSD (one shape layer, two knots) ---
const b1 = Buffer.from(agpsd.writePsd({
  width: 200, height: 200,
  children: [{
    name: 'shape', left: 20, top: 30, right: 120, bottom: 130,
    vectorMask: { paths: [{ open: false as const, fillRule: 'even-odd' as const, knots: [
      { linked: true, points: [20, 130, 20, 30, 20, 30] },
      { linked: true, points: [120, 30, 120, 130, 120, 130] },
    ] }] },
  }],
}) as ArrayBuffer);
const r1 = await tryPsdLayerImport(fakeFile('t1.psd', b1), 420, { dark: false });
console.log('T1 nodes:', r1 ? r1.nodes.length : 'null');
if (r1) {
  const n: any = r1.nodes[0];
  console.log('T1 type:', n.type, 'closed:', n.closed, 'x/y/w/h:', n.x, n.y, n.width, n.height);
  console.log('T1 anchors:', JSON.stringify(n.anchors));
}

// --- Test 2: three layers, two with vectorFill colors + one stroke-only, as-read (bottom-first) z-order ---
const mk = (name: string, x0: number, y0: number, x1: number, y1: number, fill?: any, stroke?: any) => ({
  name, left: x0, top: y0, right: x1, bottom: y1,
  vectorMask: { paths: [{ open: false as const, fillRule: 'even-odd' as const, knots: [
    { linked: true, points: [x0, y1, x0, y0, x0, y0] },
    { linked: true, points: [x1, y0, x1, y1, x1, y1] },
  ] }] },
  ...(fill ? { vectorFill: fill } : {}),
  ...(stroke ? { vectorStroke: stroke } : {}),
});
const b2 = Buffer.from(agpsd.writePsd({
  width: 400, height: 300,
  children: [
    mk('top-red', 0, 0, 100, 100, { type: 'color', color: { r: 200, g: 40, b: 40 } }),
    mk('mid-blue', 50, 50, 200, 150, { type: 'color', color: { r: 40, g: 60, b: 200 } }),
    mk('stroke-only', 220, 20, 380, 200, undefined, { strokeEnabled: true, fillEnabled: false, content: { type: 'color', color: { r: 250, g: 240, b: 230 } }, lineWidth: { units: 'Pixels', value: 6 } }),
    { name: 'group', children: [mk('nested-green', 300, 240, 390, 290, { type: 'color', color: { r: 40, g: 180, b: 90 } })] },
  ],
}) as ArrayBuffer);
const r2 = await tryPsdLayerImport(fakeFile('t2.psd', b2), 420, { dark: false });
console.log('T2 nodes:', r2?.nodes.length, 'skipped:', JSON.stringify(r2?.skipped));
for (const n of r2!.nodes as any[]) {
  console.log(' ', n.name, n.fill, n.stroke, n.strokeWidth, `(${n.x},${n.y} ${n.width}x${n.height})`, 'anchors', n.anchors.length, 'closed', n.closed);
}

// --- Test 3: pixel-only PSD must return null (flattened fallback preserved) ---
const r3 = await tryPsdLayerImport(fakeFile('test.psd', fs.readFileSync('testfiles/test.psd')), 420, { dark: false }).catch((e: any) => 'ERR:' + e.message);
console.log('T3:', r3);
console.log('DONE');
