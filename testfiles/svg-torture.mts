import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
(globalThis as any).document = new DOMParser().parseFromString('<div></div>', 'text/html');
import fs from 'fs';
import { importSvgString } from '../services/figmaBridge';
import { anchorsToPathD } from '../services/vectorMath';

// torture SVG: arcs, nested transforms, gradient fill, class-based fill, stroke-only
const torture = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0457b"/><stop offset="1" stop-color="#3b3b98"/></linearGradient></defs>
<style>.inkfill{fill:#141414}.thin{stroke-width:0.75;fill:none;stroke:#141414}</style>
<g transform="translate(20,10)">
  <path class="inkfill" d="M10 40 A 15 15 0 0 1 40 40 L 40 60 A 15 15 0 1 1 10 60 Z"/>
</g>
<g transform="scale(1.4) translate(30,20)">
  <g transform="rotate(25 20 20)">
    <rect x="0" y="0" width="30" height="18" rx="4" fill="url(#g1)"/>
  </g>
</g>
<g transform="translate(100,120) scale(0.8)">
  <circle cx="20" cy="20" r="14" class="inkfill"/>
  <ellipse cx="60" cy="24" rx="16" ry="9" fill="none" stroke="#141414" stroke-width="2"/>
  <path class="thin" d="M5 70 Q 25 50 45 70 T 85 70"/>
</g>
<text x="20" y="180" font-size="14" fill="#141414">label text</text>
</svg>`;
fs.writeFileSync('/tmp/svg_repro/torture.svg', torture);
const nodes = importSvgString(torture, { dark: false }) as any[];
console.log('nodes:', nodes.length);
for (const n of nodes) console.log(` - ${n.type} "${n.name}" x=${n.x.toFixed(1)} y=${n.y.toFixed(1)} w=${n.width} h=${n.height} fill=${n.fill} stroke=${n.stroke} sw=${n.strokeWidth} closed=${n.closed} anchors=${n.anchors ? n.anchors.length : '-'}`);
// render import result
let out = '';
for (const n of nodes) {
  if (n.type === 'path') {
    const d = anchorsToPathD(n.anchors, n.closed, n.cornerRadius || 0);
    out += `<path d="${d}" transform="translate(${n.x},${n.y})" fill="${n.fill}" ${n.stroke !== 'transparent' ? `stroke="${n.stroke}" stroke-width="${n.strokeWidth}"` : ''} ${n.evenOdd ? 'fill-rule="evenodd"' : ''}/>`;
  } else if (n.type === 'rect') {
    out += `<rect x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" rx="${n.cornerRadius||0}" fill="${n.fill}" ${n.stroke !== 'transparent' ? `stroke="${n.stroke}" stroke-width="${n.strokeWidth}"` : ''}/>`;
  } else if (n.type === 'ellipse') {
    out += `<ellipse cx="${n.x + n.width/2}" cy="${n.y + n.height/2}" rx="${n.width/2}" ry="${n.height/2}" fill="${n.fill}" ${n.stroke !== 'transparent' ? `stroke="${n.stroke}" stroke-width="${n.strokeWidth}"` : ''}/>`;
  } else if (n.type === 'circle') {
    out += `<circle cx="${n.x + n.width/2}" cy="${n.y + n.height/2}" r="${n.width/2}" fill="${n.fill}" ${n.stroke !== 'transparent' ? `stroke="${n.stroke}" stroke-width="${n.strokeWidth}"` : ''}/>`;
  } else if (n.type === 'text') {
    out += `<text x="${n.x}" y="${n.y + n.height}" font-size="${n.fontSize}" fill="${n.fill}">${n.text}</text>`;
  }
}
fs.writeFileSync('/tmp/svg_repro/torture_imported.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600"><rect width="200" height="200" fill="#fff"/>${out}</svg>`);
console.log('wrote torture_imported.svg');
