/* Ink Studio true-source harness: mounts a blocks.so block from its real
   public source. The parent app sends {inkSource:{src}} over postMessage;
   the source is compiled in the page and the component mounts fresh, so the
   canvas always renders the block exactly as its own code defines it. */
import { transform } from './sucrase.mjs';

window.__inkModuleBase = import.meta.url;
const el = document.getElementById('root');
let manifest = null;
let relmap = {};
let beuiMeta = null;
let slug = '';
let root = null;

const cache = new Map();
const loaded = new Map();
function chunkUrl(spec) {
  let url = manifest && manifest.imports && manifest.imports[spec];
  if (!url && spec.startsWith('.')) {
    const rm = slug && relmap[slug];
    if (rm && rm[spec]) url = rm[spec];
  }
  return url || null;
}
async function prime(specs) {
  await Promise.all(specs.map(async (spec) => {
    const url = chunkUrl(spec);
    if (!url) throw new Error('ink-src: cannot resolve "' + spec + '"');
    if (!cache.has(url)) {
      cache.set(url, import(url).then((m) => {
        const base = m.__ns || m;
        const out = Object.assign({}, base, { __esModule: true });
        out.default = m.default !== undefined ? m.default : (base.default !== undefined ? base.default : base);
        loaded.set(url, out);
        return out;
      }));
    }
    await cache.get(url);
  }));
}
function showErr(e) {
  document.body.innerHTML = '<pre style="padding:12px;color:#b91c1c;white-space:pre-wrap">' + String(e && e.message || e) + '</pre>';
}
async function mount(src) {
  try {
    const clean = src.replace(/\s(with|assert)\s*\{\s*type:\s*['"]json['"]\s*\}/g, '');
    const specs = [...new Set([...clean.matchAll(/(?:from|import)\s+['\"]([^'\"]+)['\"]/g)].map((m) => m[1]))];
    specs.push('react/jsx-runtime');
    await prime(specs);
    const out = transform(clean, { transforms: ['imports', 'typescript', 'jsx'], jsxRuntime: 'automatic', production: true });
    const mod = { exports: {} };
    const fn = new Function('require', 'module', 'exports', '__filename', out.code);
    fn((spec) => {
      const url = chunkUrl(spec);
      if (!url || !loaded.has(url)) throw new Error('ink-src: not preloaded: ' + spec);
      return loaded.get(url);
    }, mod, mod.exports, '/' + slug + '.tsx');
    const ex = mod.exports;
    let Comp = (beuiMeta && beuiMeta.exports && beuiMeta.exports[slug] && ex[beuiMeta.exports[slug]]) || ex.default || Object.values(ex).find((v) => typeof v === 'function' || (v && typeof v === 'object' && (typeof v.render === 'function' || !!v.$$typeof)));
    if (!Comp) throw new Error('ink-src: no component found in source');
    if (root) { try { root.unmount(); } catch { /* ignore */ } root = null; }
    await prime(['react', 'react-dom/client']);
    const R = await cache.get(chunkUrl('react'));
    const RDC = await cache.get(chunkUrl('react-dom/client'));
    root = RDC.createRoot(el);
    root.render(R.createElement(Comp));
  } catch (e) { showErr(e); }
}

/* Messages can arrive before the import map finishes loading (the parent
   posts on the iframe's load event), so park them and mount once ready. */
let pendingSrc = null;
window.addEventListener('message', (ev) => {
  const d = ev.data;
  if (d && d.inkSource && typeof d.inkSource.src === 'string') {
    if (manifest) mount(d.inkSource.src); else pendingSrc = d.inkSource.src;
  }
});

try {
  const base = new URL('.', import.meta.url).href;
  const kit = new URLSearchParams(location.search).get('kit') || 'blocksso';
  const kitDir = kit === 'beui' ? 'beui/' : '';
  manifest = await (await fetch(base + kitDir + 'importmap.json', { cache: 'no-store' })).json();
  if (kitDir) {
    for (const k in manifest.imports) manifest.imports[k] = './' + kitDir + manifest.imports[k].slice(2);
    try { beuiMeta = await (await fetch(base + kitDir + 'beui-meta.json', { cache: 'no-store' })).json(); } catch { beuiMeta = {}; }
  } else {
    try { relmap = await (await fetch(base + 'relmap.json', { cache: 'no-store' })).json(); } catch { relmap = {}; }
  }
  slug = new URLSearchParams(location.search).get('slug') || '';
  window.__inkHarnessReady = true;
  if (pendingSrc) { const s = pendingSrc; pendingSrc = null; mount(s); }
} catch (e) {
  window.__inkHarnessErr = String((e && e.message) || e);
  showErr(e);
}
