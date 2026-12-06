// Export the imported pen-text.psd node stack to SVG, rendering like VectorCanvas:
// path d translated by node x/y, text baseline at y + fs*0.95.
(globalThis as any).document = { createElement: () => { throw new Error('no canvas in node test'); } };
const { DOMParser } = await import('linkedom');
(globalThis as any).DOMParser = DOMParser;
const { tryPsdLayerImport } = await import('../services/psdImport');
const { anchorsToPathD } = await import('../services/vectorMath');
const fs = await import('fs');

function fakeFile(name: string, buf: Buffer): File { return new File([buf], name) as File; }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function buildSvg(dark: boolean): Promise<string> {
  const r = await tryPsdLayerImport(fakeFile('pen.psd', fs.readFileSync('/tmp/pen-text.psd')), undefined, { dark });
  if (!r) throw new Error('import null');
  const bg = dark ? '#161616' : '#ffffff';
  let body = `<rect x="0" y="0" width="${r.docWidth}" height="${r.docHeight}" fill="${bg}"/>`;
  for (const n of r.nodes as any[]) {
    if (n.type === 'image') continue; // Background raster is plain paper; the bg rect stands in
    if (n.type === 'path' && n.anchors) {
      const d = anchorsToPathD(n.anchors, n.closed !== false);
      body += `<g transform="translate(${n.x},${n.y})"><path d="${d}" fill="${n.fill === 'transparent' ? 'none' : n.fill}" fill-rule="${n.evenOdd ? 'evenodd' : 'nonzero'}"/></g>`;
    } else if (n.type === 'text') {
      const color = n.textColor && n.textColor !== 'transparent' ? n.textColor : (dark ? '#ffffff' : '#000000');
      const fsz = n.fontSize || 20;
      const lines = String(n.text).split('\n');
      body += `<g transform="translate(${n.x},${n.y})"><text x="0" y="${fsz * 0.95}" font-size="${fsz}" font-weight="${n.fontWeight || 700}" font-family="serif" fill="${color}">${lines.map((ln: string, i: number) => `<tspan x="0" dy="${i === 0 ? 0 : fsz * 1.15}">${esc(ln)}</tspan>`).join('')}</text></g>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.docWidth}" height="${r.docHeight}" viewBox="0 0 ${r.docWidth} ${r.docHeight}">${body}</svg>`;
}

await fs.promises.writeFile('/tmp/pen_ours.svg', await buildSvg(false));
await fs.promises.writeFile('/tmp/pen_ours_dark.svg', await buildSvg(true));
const r2 = await tryPsdLayerImport(fakeFile('pen.psd', fs.readFileSync('/tmp/pen-text.psd')), undefined, { dark: true });
for (const n of r2!.nodes as any[]) {
  if (n.type === 'text') console.log('TEXT', JSON.stringify(n.text), 'at', n.x, n.y, 'size', n.width + 'x' + n.height, 'fs', n.fontSize, 'color', n.textColor);
  if (n.type === 'path') console.log('PATH', n.name, 'at', n.x, n.y, 'size', n.width + 'x' + n.height, 'fill', n.fill);
}
console.log('wrote /tmp/pen_ours.svg and /tmp/pen_ours_dark.svg');
