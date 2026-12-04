import * as fs from 'fs';
import { tryVectorDocumentImport } from '../services/fileImport';
import { importSvgString } from '../services/figmaBridge';

async function run(name: string, path: string) {
  const buf = fs.readFileSync(path);
  const file = new File([new Uint8Array(buf)], name);
  const res = await tryVectorDocumentImport(file);
  if (!res) { console.log(name, '-> null (fallback to image)'); return; }
  const nodes = importSvgString(res.svg);
  const paths = nodes.filter(n => n.type === 'path');
  const withAnchors = paths.filter(n => (n as any).anchors && (n as any).anchors.length > 0);
  console.log(`${name}: source=${res.source} shapes=${res.shapeCount} nodes=${nodes.length} paths=${paths.length} withAnchors=${withAnchors.length}`);
  const n0: any = withAnchors[0];
  if (n0) console.log(`  first: anchors=${n0.anchors.length} closed=${n0.closed} fill=${JSON.stringify(n0.fill)} bboxW=${Math.round(n0.width)} bboxH=${Math.round(n0.height)}`);
}

(async () => {
  await run('1.ai', '/workspace/y2kcoll-x/y2kcoll-pngs-c/Free Pack/1.ai');
  await run('make-pdf.pdf', 'testfiles/make-pdf.pdf');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
