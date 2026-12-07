/**
 * blockAtoms: the shared engine that makes every block brand fully editable.
 *
 * A block stays LIVE (an iframe page for Landkit/beui/blocks.so, or an inline
 * React mount for bencho/reactbits). This engine reads the live DOM, tags the
 * meaningful elements as atoms, and applies edits (CSS overrides + text swaps)
 * back into the same DOM. Edits are stored on the scene node as atomEdits and
 * re-applied on every load, so edited blocks survive reload and cloud sync.
 *
 * @license SPDX-License-Identifier: Apache-2.0
 */

export interface BlockAtom {
  /** Stable atom id ('a0'...), assigned in DOM order; edits key off it. */
  id: string;
  /** Rect in the block's natural coordinates. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Bounding rect of the text run inside the atom, natural coords. */
  trx?: number;
  tryy?: number;
  trw?: number;
  trh?: number;
  kind: 'box' | 'text' | 'icon' | 'image';
  tag: string;
  text: string;
  bg: string;
  bgAlpha: number;
  color: string;
  radius: number;
  stroke: string;
  strokeW: number;
  fontSize: number;
  fontWeight: string;
  fontFamily: string;
  opacity: number;
  src?: string;
  /** True when the element's own background is a gradient or image (not flat). */
  gradient?: boolean;
}

/** One saved edit for an atom: CSS overrides and/or a text replacement. */
export interface AtomEdit {
  css?: Record<string, string>;
  text?: string;
  icon?: string;
  src?: string;
}

export type AtomEdits = Record<string, AtomEdit>;

const TEXTY = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'a', 'button', 'label', 'li', 'td', 'th', 'strong', 'em', 'small', 'code', 'blockquote', 'figcaption', 'summary', 'div']);

/**
 * Walk the block's live DOM and return its selectable atoms. Elements are
 * tagged with data-ink-atom so edits can find them again after a reload.
 * Inner-most pieces win: a candidate fully containing another kept candidate
 * is dropped, so buttons and headlines surface instead of their wrappers.
 */
export function collectBlockAtoms(win: Window, root: Element, baseHref: string, natW: number, natH: number): BlockAtom[] {
  const inlineKids = (el: Element) =>
    Array.prototype.every.call(el.children, (c: Element) => {
      const ccs = win.getComputedStyle(c);
      return ccs.display.startsWith('inline') || c.tagName.toLowerCase() === 'svg' || c.tagName.toLowerCase() === 'br';
    });
  /* pass 1 keeps the strict, long-standing gates. pass 2 (only when pass 1
     finds nothing, e.g. animated split-text blocks whose per-char spans are
     too small to stand alone) relaxes the page-root gate for full-bleed text
     runs and lets inline-block char wrappers count as one text atom */
  const scan = (relaxed: boolean) => {
    const cands: { el: Element; r: DOMRect; textRun?: boolean }[] = [];
    root.querySelectorAll('*').forEach((el) => {
      const tag = el.tagName.toLowerCase();
      const cs = win.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 6) return;
      const isTextRun = (el.textContent || '').trim().length > 0 && el.childElementCount > 0 && inlineKids(el);
      if (r.width > natW * 0.98 && r.height > natH * 0.9 && !(relaxed && isTextRun)) return; // page root
      if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'br' || tag === 'path' || tag === 'circle' || tag === 'rect' || tag === 'line' || tag === 'g') return;
      if (tag === 'button' && (el.textContent || '').trim().toLowerCase() === 'atoms') return; // the app's own badge
      const kids = el.childElementCount;
      let keep = false;
      let textRun = false;
      if (tag === 'img' || tag === 'input' || tag === 'textarea' || tag === 'select') keep = true;
      else if (tag === 'svg') keep = r.width >= 10 && r.height >= 10;
      else if (kids === 0) keep = (el.textContent || '').trim().length > 0 || cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || (parseFloat(cs.borderTopWidth) || 0) > 0.5;
      else if (TEXTY.has(tag)) {
        // keep containers whose children are all inline/text/svg (a styled
        // heading, pill or link) but not layout wrappers
        keep = inlineKids(el);
      } else if (relaxed && kids >= 2 && isTextRun) {
        keep = true;
        textRun = true;
      }
      if (!keep) return;
      cands.push({ el, r, textRun });
    });
    return cands;
  };
  let cands = scan(false);
  if (!cands.length) cands = scan(true);
  // inner-most wins
  cands.sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
  const kept: typeof cands = [];
  for (const c of cands) {
    const containsKept = kept.some((k) => k.r.left <= c.r.left + 1 && k.r.top <= c.r.top + 1 && k.r.right >= c.r.right - 1 && k.r.bottom >= c.r.bottom - 1);
    if (containsKept) continue;
    kept.push(c);
  }
  const atoms: BlockAtom[] = [];
  kept.forEach((c, i) => {
    const id = 'a' + i;
    try { c.el.setAttribute('data-ink-atom', id); } catch { /* ignore */ }
    const tag = c.el.tagName.toLowerCase();
    const cs = win.getComputedStyle(c.el);
    const bgRaw = cs.backgroundColor;
    const bgm = bgRaw.match(/rgba?\(([^)]+)\)/);
    let bg = 'transparent';
    let bgAlpha = 0;
    if (bgm) {
      const parts = bgm[1].split(',').map((s: string) => parseFloat(s.trim()));
      bgAlpha = parts.length > 3 ? parts[3] : 1;
      bg = 'rgb(' + Math.round(parts[0]) + ',' + Math.round(parts[1]) + ',' + Math.round(parts[2]) + ')';
    }
    const bgImage = cs.backgroundImage;
    const gradient = !!bgImage && bgImage !== 'none';
    const strokeW = parseFloat(cs.borderTopWidth) || 0;
    const radius = Math.min(...[cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v: string) => parseFloat(v) || 0));
    const text = (c.el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 140);
    let kind: BlockAtom['kind'] = 'box';
    let src: string | undefined;
    if (tag === 'img') {
      kind = 'image';
      const raw = c.el.getAttribute('src') || c.el.getAttribute('data-src') || '';
      try { src = raw ? new URL(raw, baseHref).href : undefined; } catch { src = raw || undefined; }
    } else if (!text) {
      const svgEl = tag === 'svg' ? c.el : (c.el.querySelector('svg') as SVGSVGElement | null);
      if (svgEl) kind = 'icon';
    } else if (TEXTY.has(tag) || tag === 'svg' || c.textRun) {
      kind = 'text';
    }
    const atom: BlockAtom = {
      id,
      x: Math.round(c.r.left), y: Math.round(c.r.top), w: Math.round(c.r.width), h: Math.round(c.r.height),
      kind, tag, text,
      bg, bgAlpha, gradient,
      color: cs.color,
      radius, stroke: strokeW > 0.5 ? cs.borderTopColor : 'transparent', strokeW,
      fontSize: parseFloat(cs.fontSize) || 12, fontWeight: cs.fontWeight,
      fontFamily: (cs.fontFamily.split(',')[0] || 'sans-serif').replace(/["']/g, ''),
      opacity: parseFloat(cs.opacity) || 1,
      src,
    };
    // text run rect
    let tr: DOMRect | null = null;
    c.el.querySelectorAll('*').forEach((d) => {
      if (d.childElementCount === 0 && (d.textContent || '').trim()) {
        const dr = d.getBoundingClientRect();
        tr = tr
          ? new DOMRect(Math.min(tr.left, dr.left), Math.min(tr.top, dr.top), Math.max(tr.right, dr.right) - Math.min(tr.left, dr.left), Math.max(tr.bottom, dr.bottom) - Math.min(tr.top, dr.top))
          : dr;
      }
    });
    const t = tr as DOMRect | null;
    if (t) { atom.trx = Math.round(t.left); atom.tryy = Math.round(t.top); atom.trw = Math.round(t.width); atom.trh = Math.round(t.height); }
    atoms.push(atom);
  });
  return atoms;
}

/** CSS rules for one node's edits, scoped by scopePrefix (may be empty). */
export function editsToCssRules(edits: AtomEdits | undefined, scopePrefix: string): string {
  if (!edits) return '';
  const out: string[] = [];
  for (const [id, e] of Object.entries(edits)) {
    if (!e.css) continue;
    const decls = Object.entries(e.css).map(([k, v]) => `${k}: ${v} !important;`).join(' ');
    if (decls) out.push(`${scopePrefix} [data-ink-atom="${id}"] { ${decls} }`);
  }
  return out.join('\n');
}

/** Apply text/icon/image edits directly to the live DOM. */
export function applyDirectEdits(root: Element, edits: AtomEdits | undefined, iconPaths?: Record<string, string>): void {
  if (!edits) return;
  for (const [id, e] of Object.entries(edits)) {
    const el = root.querySelector(`[data-ink-atom="${id}"]`);
    if (!el) continue;
    const iconVal = e.icon && iconPaths ? iconPaths[e.icon] : undefined;
    if (e.icon && iconVal) {
      const svg = el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg');
      if (svg) {
        if (typeof iconVal === 'object' && (iconVal as { body?: string }).body) {
          const b = iconVal as { body: string; vb: string };
          svg.innerHTML = b.body;
          if (b.vb) svg.setAttribute('viewBox', b.vb);
        } else {
          svg.innerHTML = `<path d="${iconVal}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
      }
    }
    if (e.src && el.tagName.toLowerCase() === 'img') {
      (el as HTMLImageElement).src = e.src;
    }
    if (e.text !== undefined) {
      const first = el.children.length ? el.children[0] : null;
      const target = first && first.tagName.toLowerCase() === 'span' && (first.textContent || '').trim() ? first : el;
      if (target.textContent !== e.text) target.textContent = e.text;
    }
  }
}
