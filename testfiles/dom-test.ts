import { DOMParser } from 'linkedom';
(globalThis as any).DOMParser = DOMParser;
import * as fs from 'fs';
import { importSvgString } from '../services/figmaBridge';
import { tryVectorDocumentImport } from '../services/fileImport';
import { extractSvgFromAiPostscript } from '../services/vectorExtract';

function report(tag: string, svg: string) {
  const nodes = importSvgString(svg);
  const paths = nodes.filter(n => n.type === 'path');
  const withAnchors = paths.filter(n => (n as any).anchors?.length > 0);
  console.log(`${tag}: nodes=${nodes.length} paths=${paths.length} withAnchors=${withAnchors.length}`);
  const n0: any = withAnchors[0];
  if (n0) console.log(`  first: anchors=${n0.anchors.length} closed=${n0.closed} fill=${JSON.stringify(n0.fill ?? null)} w=${Math.round(n0.width)} h=${Math.round(n0.height)}`);
}

const ai = extractSvgFromAiPostscript(fs.readFileSync('/workspace/y2kcoll-x/y2kcoll-pngs-c/Free Pack/1.ai', 'utf8'));
console.log(`1.ai extract: shapes=${ai.shapeCount} skipped=${JSON.stringify(ai.skipped)}`);
report('1.ai nodes', ai.svg);

(async () => {
  const res = await tryVectorDocumentImport(new File([new Uint8Array(fs.readFileSync('testfiles/make-pdf.pdf'))], 'make-pdf.pdf'));
  if (!res) { console.log('pdf -> null'); return; }
  console.log(`pdf extract: shapes=${res.shapeCount} skipped=${JSON.stringify(res.skipped)}`);
  report('pdf nodes', res.svg);
})();
