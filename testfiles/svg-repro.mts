import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
(globalThis as any).document = new DOMParser().parseFromString('<div></div>', 'text/html');
import fs from 'fs';
import { importSvgString } from '../services/figmaBridge';
import { anchorsToPathD } from '../services/vectorMath';
import { svgPathDToAnchors } from '../services/vectorExtract';

const src = fs.readFileSync(process.argv[2] || '/tmp/horizon_extract.svg', 'utf8');
const nodes = importSvgString(src, { dark: false }) as any[];
console.log('nodes:', nodes.length);
const types: any = {}; nodes.forEach(n => types[n.type] = (types[n.type]||0)+1);
console.log('types:', JSON.stringify(types));

// diagnostics straight off the parser
const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
const paths = [...doc.querySelectorAll('path')];
let multiSub = 0, gapPaths = 0, zeroTwo = 0;
for (const el of paths) {
  const d = el.getAttribute('d'); if (!d) continue;
  const p = svgPathDToAnchors(d);
  if (p.skippedArcs) gapPaths++;
  const ms = (d.match(/M/gi)||[]).length;
  if (ms > 1) multiSub++;
  if (p.anchors.length < 2) zeroTwo++;
}
console.log('path elements:', paths.length, 'multi-subpath:', multiSub, 'with skipped arcs:', gapPaths, 'dropped (<2 anchors):', zeroTwo);

const esc = (s:string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
let out = '';
for (const n of nodes) {
  if (n.type === 'path') {
    const d = anchorsToPathD(n.anchors, n.closed, n.cornerRadius || 0);
    out += `<path d="${d}" transform="translate(${n.x},${n.y})" fill="${esc(n.fill)}" ${n.stroke !== 'transparent' ? `stroke="${esc(n.stroke)}" stroke-width="${n.strokeWidth}"` : ''} ${n.evenOdd ? 'fill-rule="evenodd"' : ''} opacity="${n.opacity}"/>`;
  } else if (n.type === 'rect') {
    out += `<rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="${n.cornerRadius||0}" fill="${esc(n.fill)}" ${n.stroke !== 'transparent' ? `stroke="${esc(n.stroke)}" stroke-width="${n.strokeWidth}"` : ''} opacity="${n.opacity}"/>`;
  } else if (n.type === 'ellipse') {
    out += `<ellipse cx="${n.x + n.width/2}" cy="${n.y + n.height/2}" rx="${n.width/2}" ry="${n.height/2}" fill="${esc(n.fill)}" opacity="${n.opacity}"/>`;
  } else if (n.type === 'line') {
    out += `<line x1="${n.x}" y1="${n.y}" x2="${n.x + n.width}" y2="${n.y + n.height}" stroke="${esc(n.stroke !== 'transparent' ? n.stroke : n.fill)}" stroke-width="${n.strokeWidth||3}" opacity="${n.opacity}"/>`;
  }
}
// bounds from nodes
let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
for (const n of nodes) { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + n.width); maxY = Math.max(maxY, n.y + n.height); }
const vb = `${minX} ${minY} ${Math.ceil(maxX-minX)} ${Math.ceil(maxY-minY)}`;
fs.writeFileSync('/tmp/svg_repro/imported.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="900" height="${Math.round(900*(maxY-minY)/(maxX-minX))}"><rect x="${minX}" y="${minY}" width="${Math.ceil(maxX-minX)}" height="${Math.ceil(maxY-minY)}" fill="#ffffff"/>${out}</svg>`);
console.log('wrote /tmp/svg_repro/imported.svg, viewBox', vb);
