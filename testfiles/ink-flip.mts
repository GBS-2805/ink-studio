// Node test for services/inkOnDark.ts wiring into SVG + PSD imports
(globalThis as any).document = { createElement: () => { throw new Error('no canvas in node test'); } };
const { DOMParser } = await import('linkedom');
(globalThis as any).DOMParser = DOMParser;
const { flipDarkInk, inkLuminance } = await import('../services/inkOnDark');
const { importSvgString } = await import('../services/figmaBridge');
const agpsd = await import('ag-psd');
const { tryPsdLayerImport } = await import('../services/psdImport');
const fs = await import('fs');

// unit
console.log('flip #000000:', flipDarkInk('#000000', true));
console.log('flip #2c2e35:', flipDarkInk('#2c2e35', true));
console.log('keep #4a5568:', flipDarkInk('#4a5568', true));
console.log('keep #eb631b:', flipDarkInk('#EB631B', true));
console.log('keep transparent:', flipDarkInk('transparent', true), 'keep light-theme:', flipDarkInk('#000000', false));
console.log('lum #2c2e35:', inkLuminance(0x2c, 0x2e, 0x35).toFixed(3), 'lum #4a5568:', inkLuminance(0x4a, 0x55, 0x68).toFixed(3));

// svg import, dark: arc path fill #141414 -> #ebebeb; gradient rect #e0457b stays
const torture = await fs.promises.readFile('/tmp/svg_repro/torture.svg', 'utf8');
const darkNodes = importSvgString(torture, { dark: true }) as any[];
const lightNodes = importSvgString(torture, { dark: false }) as any[];
const count = (arr: any[], fill: string) => arr.filter((n: any) => (n.fill || '').toLowerCase() === fill).length;
console.log('dark fills:', darkNodes.map((n: any) => n.fill).join(','), 'texts:', darkNodes.filter((n: any) => n.type === 'text').map((n: any) => n.textColor).join(','));
console.log('light fills:', lightNodes.map((n: any) => n.fill).join(','), 'texts:', lightNodes.filter((n: any) => n.type === 'text').map((n: any) => n.textColor).join(','));
console.log('counts:', darkNodes.length, lightNodes.length);

// psd pen-text: it carries its own white Background (paper), so inks stay
// as-authored even on a dark board -- text stays dark on the imported paper.
function fakeFile(name: string, buf: Buffer): File { return new File([buf], name) as File; }
const r = await tryPsdLayerImport(fakeFile('pen.psd', fs.readFileSync('/tmp/pen-text.psd')), 420);
const texts = r ? r.nodes.filter((n: any) => n.type === 'text') : [];
console.log('psd texts:', texts.length, texts.map((n: any) => n.textColor).join(','), 'positions', texts.map((n: any) => n.x + ',' + n.y).join(' '));
const shapes = r ? r.nodes.filter((n: any) => n.type === 'path') : [];
console.log('psd shape fills:', shapes.map((n: any) => n.fill).join(','));

// svg with its own full-canvas paper: no flip
const paperSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect x="0" y="0" width="300" height="300" fill="#ffffff"/><text x="20" y="60" font-size="24" fill="#141414">Paper</text></svg>`;
const paperNodes = importSvgString(paperSvg, { dark: true }) as any[];
console.log('paper svg:', paperNodes.map((n: any) => n.type + '=' + (n.fill || n.textColor)).join(' '));
// svg without paper: flips
const noPaperSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><text x="20" y="60" font-size="24" fill="#141414">Ink</text></svg>`;
const noPaperNodes = importSvgString(noPaperSvg, { dark: true }) as any[];
console.log('no-paper svg:', noPaperNodes.map((n: any) => n.type + '=' + (n.fill || n.textColor)).join(' '));

let ok = true;
if (flipDarkInk('#000000', true) !== '#ffffff') { ok = false; console.log('FAILED CHECK 1'); }
if (flipDarkInk('#2c2e35', true) !== '#d3d1ca') { ok = false; console.log('FAILED CHECK 2'); }
if (flipDarkInk('#4a5568', true) !== '#4a5568') { ok = false; console.log('FAILED CHECK 3'); }
if (flipDarkInk('#000000', false) !== '#000000') { ok = false; console.log('FAILED CHECK 4'); }
if (count(darkNodes, '#141414') !== 0 || count(lightNodes, '#141414') !== 3) { ok = false; console.log('FAILED CHECK 5'); }
if (count(darkNodes, '#ebebeb') !== 3 || count(lightNodes, '#ebebeb') !== 0) { ok = false; console.log('FAILED CHECK 6'); }
if (count(darkNodes, '#e0457b') !== 1 || count(lightNodes, '#e0457b') !== 1) { ok = false; console.log('FAILED CHECK 7'); }
if (texts.length !== 2 || !texts.every((n: any) => n.textColor !== '#ffffff')) { ok = false; console.log('FAILED CHECK 8'); }
if (shapes.find((n: any) => n.name === 'Shape 2')?.fill !== '#000000') { ok = false; console.log('FAILED CHECK 9'); }
if (shapes.find((n: any) => n.name === 'Shape 1')?.fill !== '#c71c1c') { ok = false; console.log('FAILED CHECK 10'); }
if (!paperNodes.length || paperNodes.some((n: any) => n.type === 'text' && n.fill === '#ffffff') || !paperNodes.some((n: any) => n.type === 'rect' && n.fill === '#ffffff')) { ok = false; console.log('FAILED CHECK 11'); }
if (noPaperNodes.length !== 1 || noPaperNodes[0].fill !== '#ebebeb') { ok = false; console.log('FAILED CHECK 12'); }
console.log(ok ? 'ALL OK' : 'FAIL');
