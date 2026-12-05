/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LKLayer: mounts LandingKit (designprompts.dev) items as REAL rendered,
 * INTERACTIVE components. Each node carrying lkSlug shows the item's live
 * preview with the browser frame stripped: the item itself fills the node.
 * Select and drag happen on the outer grab band around a selected node, or
 * anywhere on a not-yet-selected node's first tap. The "atoms" badge (or a
 * double-tap on the grab band) enters direct select: the item's atoms light
 * up dashed and a tap selects one.
 */
import React from 'react';
import type { Artboard, SceneNode } from '../types';

const NAT_W = 520;
const NAT_H = 325;
const GRAB = 18; // outer grab band width in node px, used for drag when selected

interface AtomRect { x: number; y: number; w: number; h: number }

interface LKLayerProps {
  nodes: SceneNode[];
  selectedIds: string[];
  viewport: { panX: number; panY: number; zoom: number };
  artboard: Artboard;
  canvasSize: { w: number; h: number };
  onSelectIds: (ids: string[]) => void;
  onLiveUpdateNodes: (nodes: SceneNode[]) => void;
  onCommitNodes: (nodes: SceneNode[], label: string) => void;
}

// Strips the fake browser window (title bar + rim) inside the item pages so
// only the component itself shows.
const STRIP_CSS = [
  '[data-hook="pane.window"] .rim > div:first-child{display:none!important}',
  '[data-hook="pane.window"] .rim{aspect-ratio:auto!important;border-radius:0!important;border-width:0!important;box-shadow:none!important}',
].join('');

// Cyberpunk only: clears the item's own dark demo backdrop so the component
// sits straight on the artboard paper. Other styles keep their backdrops.
const BG_STRIP_CSS = [
  'html{color-scheme:light!important}',
  'html,body{background:transparent!important}',
  '[data-hook="pane.window"]{background:transparent!important}',
  '[data-hook="pane.window"] .rim{background:transparent!important}',
  '[data-hook="pane.window"] .rim > *{background:transparent!important}',
  '[data-hook="pane.window"] .rim [data-style]{background:transparent!important}',
  '[data-hook="pane.window"] .rim [data-ready]{background:transparent!important}',
].join('');

const LkFrame: React.FC<{ node: SceneNode; atomMode?: boolean; onAtoms?: (id: string, rects: AtomRect[]) => void }> = ({ node, atomMode, onAtoms }) => {
  const ref = React.useRef<HTMLIFrameElement>(null);
  const loaded = React.useRef(false);
  const lkAccent = (node as { lkAccent?: string }).lkAccent;
  const lkStyle = (node as { lkStyle?: string }).lkStyle;
  const kit = (node as { lkKit?: string }).lkKit || 'industrial';
  const slug = (node as { lkSlug?: string }).lkSlug;
  React.useEffect(() => {
    const f = ref.current;
    if (!f) return;
    const send = () => {
      try { f.contentWindow?.postMessage({ lkBridge: { lkAccent, lkStyle } }, '*'); } catch { /* ignore */ }
    };
    if (loaded.current) send();
    f.addEventListener('load', send);
    return () => f.removeEventListener('load', send);
  }, [lkAccent, lkStyle, kit, slug]);
  // Strip the browser chrome from the mounted page (same-origin iframe).
  React.useEffect(() => {
    const f = ref.current;
    if (!f) return;
    const strip = () => {
      try {
        const doc = f.contentDocument;
        if (!doc || doc.getElementById('lk-strip')) return;
        const st = doc.createElement('style');
        st.id = 'lk-strip';
        st.textContent = STRIP_CSS;
        (doc.head || doc.documentElement).appendChild(st);
        if (kit === 'cyberpunk' && !doc.getElementById('lk-strip-bg')) {
          const st2 = doc.createElement('style');
          st2.id = 'lk-strip-bg';
          st2.textContent = BG_STRIP_CSS;
          (doc.head || doc.documentElement).appendChild(st2);
        }
      } catch { /* ignore */ }
    };
    if (loaded.current) strip();
    f.addEventListener('load', strip);
    return () => f.removeEventListener('load', strip);
  }, [kit, slug]);
  // Collect the item's selectable atoms while direct select is open.
  React.useEffect(() => {
    if (!atomMode || !onAtoms) return;
    const f = ref.current;
    if (!f) return;
    const t = window.setTimeout(() => {
      try {
        const doc = f.contentDocument;
        if (!doc) return;
        const pane = doc.querySelector('[data-hook="pane.window"]');
        const rim = pane && pane.querySelector('.rim');
        const root = (rim && rim.lastElementChild) || pane || doc.body;
        if (!root) return;
        const win = doc.defaultView;
        if (!win) return;
        const inlineish = (el: Element) => { const cs = win.getComputedStyle(el); return cs.display.startsWith('inline'); };
        const cands: { el: Element; r: DOMRect }[] = [];
        root.querySelectorAll('*').forEach((el) => {
          const tag = el.tagName.toLowerCase();
          const kids = el.childElementCount;
          let keep = false;
          if (kids === 0) keep = true;
          else if (tag === 'svg' || tag === 'button' || tag === 'a' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'label' || tag === 'img') {
            keep = Array.prototype.every.call(el.children, (c: Element) => inlineish(c) || c.tagName.toLowerCase() === 'svg');
          }
          if (!keep) return;
          const cs = win.getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return;
          const r = el.getBoundingClientRect();
          if (r.width < 10 || r.height < 8) return;
          if (r.width > NAT_W * 0.96 && r.height > NAT_H * 0.8) return;
          cands.push({ el, r });
        });
        const rects: AtomRect[] = [];
        for (const c of cands) {
          const inside = cands.some((o) => o !== c && o.r.left <= c.r.left + 1 && o.r.top <= c.r.top + 1 && o.r.right >= c.r.right - 1 && o.r.bottom >= c.r.bottom - 1);
          if (inside) continue;
          if (rects.some((q) => Math.abs(q.x - c.r.left) < 2 && Math.abs(q.y - c.r.top) < 2 && Math.abs(q.w - c.r.width) < 2 && Math.abs(q.h - c.r.height) < 2)) continue;
          rects.push({ x: Math.round(c.r.left), y: Math.round(c.r.top), w: Math.round(c.r.width), h: Math.round(c.r.height) });
        }
        onAtoms(node.id, rects);
      } catch { /* ignore */ }
    }, 80);
    return () => window.clearTimeout(t);
  }, [atomMode, node.id, onAtoms]);
  return (
    <iframe
      ref={ref}
      onLoad={() => { loaded.current = true; }}
      title={node.name}
      src={`${import.meta.env.BASE_URL}lk/${kit}/${slug}.html`}
      loading="lazy"
      style={{
        width: NAT_W,
        height: NAT_H,
        border: 'none',
        transform: `scale(${node.width / NAT_W}, ${node.height / NAT_H})`,
        transformOrigin: '0 0',
        display: 'block',
        pointerEvents: 'auto',
      }}
    />
  );
};

export const LKLayer: React.FC<LKLayerProps> = ({
  nodes, selectedIds, viewport, artboard, canvasSize,
  onSelectIds, onLiveUpdateNodes, onCommitNodes,
}) => {
  const lkNodes = nodes.filter((n) => (n as { lkSlug?: string }).lkSlug);
  const zoomRef = React.useRef(viewport.zoom);
  zoomRef.current = viewport.zoom;
  const nodesRef = React.useRef(nodes);
  nodesRef.current = nodes;
  const dragRef = React.useRef<{ id: string; sx: number; sy: number; ox: number; oy: number; lx: number; ly: number; moved: boolean } | null>(null);
  const [atomModeId, setAtomModeId] = React.useState<string | null>(null);
  const [atomSel, setAtomSel] = React.useState<string | null>(null);
  const [atomRects, setAtomRects] = React.useState<Record<string, AtomRect[]>>({});
  const lastTapRef = React.useRef<{ t: number; id: string }>({ t: 0, id: '' });
  const onAtoms = React.useCallback((id: string, rects: AtomRect[]) => {
    setAtomRects((m) => (m[id] && m[id].length === rects.length ? m : { ...m, [id]: rects }));
  }, []);
  React.useEffect(() => {
    if (atomModeId && !selectedIds.includes(atomModeId)) { setAtomModeId(null); setAtomSel(null); }
  }, [selectedIds, atomModeId]);

  const handleMove = React.useCallback((e: PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
    if (!d.moved) return;
    d.lx = e.clientX;
    d.ly = e.clientY;
    const nx = Math.round(d.ox + (e.clientX - d.sx) / zoomRef.current);
    const ny = Math.round(d.oy + (e.clientY - d.sy) / zoomRef.current);
    onLiveUpdateNodes(nodesRef.current.map((n) => (n.id === d.id ? { ...n, x: nx, y: ny } : n)));
  }, [onLiveUpdateNodes]);

  const handleUp = React.useCallback(() => {
    const d = dragRef.current;
    window.removeEventListener('pointermove', handleMove, true);
    window.removeEventListener('pointerup', handleUp, true);
    dragRef.current = null;
    if (d && d.moved) {
      const nx = Math.round(d.ox + (d.lx - d.sx) / zoomRef.current);
      const ny = Math.round(d.oy + (d.ly - d.sy) / zoomRef.current);
      onCommitNodes(
        nodesRef.current.map((n) => (n.id === d.id ? { ...n, x: nx, y: ny } : n)),
        'Moved kit block'
      );
    }
  }, [handleMove, onCommitNodes]);

  const openAtoms = (id: string) => { setAtomModeId(id); setAtomSel(null); };
  const exitAtoms = () => { setAtomModeId(null); setAtomSel(null); };

  const handleDown = (node: SceneNode) => (e: React.PointerEvent) => {
    e.stopPropagation();
    const now = Date.now();
    const lt = lastTapRef.current;
    if (now - lt.t < 380 && lt.id === node.id) {
      openAtoms(node.id);
      lastTapRef.current = { t: 0, id: '' };
      return;
    }
    lastTapRef.current = { t: now, id: node.id };
    onSelectIds([node.id]);
    dragRef.current = { id: node.id, sx: e.clientX, sy: e.clientY, ox: node.x, oy: node.y, lx: e.clientX, ly: e.clientY, moved: false };
    window.addEventListener('pointermove', handleMove, true);
    window.addEventListener('pointerup', handleUp, true);
  };

  const handleAtomTap = (node: SceneNode) => (e: React.PointerEvent) => {
    e.stopPropagation();
    const now = Date.now();
    const lt = lastTapRef.current;
    if (now - lt.t < 380 && lt.id === node.id) {
      exitAtoms();
      lastTapRef.current = { t: 0, id: '' };
      return;
    }
    lastTapRef.current = { t: now, id: node.id };
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const lx = ((e.clientX - r.left) / r.width) * NAT_W;
    const ly = ((e.clientY - r.top) / r.height) * NAT_H;
    const rects = atomRects[node.id] || [];
    let hit = -1;
    for (let i = rects.length - 1; i >= 0; i--) {
      const q = rects[i];
      if (lx >= q.x - 6 && lx <= q.x + q.w + 6 && ly >= q.y - 6 && ly <= q.y + q.h + 6) { hit = i; break; }
    }
    if (hit >= 0) setAtomSel(`${node.id}:${hit}`);
    else exitAtoms();
  };

  if (lkNodes.length === 0) return null;
  return (
    <div className="absolute inset-0" style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transformOrigin: '0 0',
          transform: `translate(${canvasSize.w / 2 + viewport.panX}px, ${
            canvasSize.h / 2 + viewport.panY
          }px) scale(${viewport.zoom}) translate(${-(artboard.x + artboard.width / 2)}px, ${-(artboard.y + artboard.height / 2)}px)`,
        }}
      >
        {lkNodes.map((node) => {
          const selected = selectedIds.includes(node.id);
          const atomsOpen = atomModeId === node.id && selected;
          const rects = atomRects[node.id] || [];
          return (
            <div
              key={node.id}
              style={{
                position: 'absolute',
                left: node.x,
                top: node.y,
                width: node.width,
                height: node.height,
                transform: `rotate(${node.rotation}deg) scale(${node.scaleX}, ${node.scaleY})`,
                transformOrigin: '50% 50%',
                pointerEvents: 'auto',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  borderRadius: node.cornerRadius ? `${node.cornerRadius}px` : undefined,
                  background: ((node as { lkKit?: string }).lkKit || 'industrial') === 'cyberpunk' ? 'transparent' : '#141414',
                }}
              >
                <LkFrame node={node} atomMode={atomsOpen} onAtoms={onAtoms} />
              </div>
              {atomsOpen && (
                <div
                  style={{ position: 'absolute', inset: 0, pointerEvents: 'auto', touchAction: 'none' }}
                  onPointerDown={handleAtomTap(node)}
                >
                  {rects.map((q, i) => {
                    const on = atomSel === `${node.id}:${i}`;
                    const sx = node.width / NAT_W;
                    const sy = node.height / NAT_H;
                    return (
                      <div
                        key={i}
                        style={{
                          position: 'absolute',
                          left: q.x * sx,
                          top: q.y * sy,
                          width: q.w * sx,
                          height: q.h * sy,
                          borderRadius: 4,
                          border: on ? '2px solid var(--wheel-accent, #E3B4F5)' : '1.5px dashed var(--wheel-accent, #E3B4F5)',
                          opacity: on ? 1 : 0.65,
                          background: on ? 'color-mix(in srgb, var(--wheel-accent, #E3B4F5) 12%, transparent)' : 'transparent',
                          pointerEvents: 'none',
                        }}
                      />
                    );
                  })}
                </div>
              )}
              {selected && !atomsOpen && (
                <>
                  <div onPointerDown={handleDown(node)} style={{ position: 'absolute', left: -GRAB, right: -GRAB, top: -GRAB, height: GRAB, pointerEvents: 'auto', touchAction: 'none', cursor: 'grab' }} />
                  <div onPointerDown={handleDown(node)} style={{ position: 'absolute', left: -GRAB, right: -GRAB, bottom: -GRAB, height: GRAB, pointerEvents: 'auto', touchAction: 'none', cursor: 'grab' }} />
                  <div onPointerDown={handleDown(node)} style={{ position: 'absolute', left: -GRAB, top: 0, bottom: 0, width: GRAB, pointerEvents: 'auto', touchAction: 'none', cursor: 'grab' }} />
                  <div onPointerDown={handleDown(node)} style={{ position: 'absolute', right: -GRAB, top: 0, bottom: 0, width: GRAB, pointerEvents: 'auto', touchAction: 'none', cursor: 'grab' }} />
                  <button
                    type="button"
                    onPointerDown={(e) => { e.stopPropagation(); openAtoms(node.id); }}
                    style={{
                      position: 'absolute',
                      top: -30,
                      left: 0,
                      minHeight: 24,
                      padding: '2px 9px',
                      borderRadius: 999,
                      fontSize: 9,
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                      color: 'var(--wheel-accent, #E3B4F5)',
                      background: 'rgba(19,21,26,0.82)',
                      border: '1px solid color-mix(in srgb, var(--wheel-accent, #E3B4F5) 55%, transparent)',
                      pointerEvents: 'auto',
                      touchAction: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    atoms
                  </button>
                </>
              )}
              {!selected && !atomsOpen && (
                <div
                  onPointerDown={handleDown(node)}
                  style={{ position: 'absolute', inset: 0, pointerEvents: 'auto', touchAction: 'none' }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
