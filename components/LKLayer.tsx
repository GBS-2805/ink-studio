/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LKLayer: mounts LandingKit (designprompts.dev) items as REAL rendered,
 * INTERACTIVE components. Each node carrying lkSlug shows the item's bundled
 * live-preview window (real markup, real CSS, real type) aligned with the
 * camera transform. Taps inside the component reach the component (switches
 * flip, tabs switch, accordions open via the pages' interaction bridge).
 * Select and drag happen on the window's title bar, or anywhere on a
 * not-yet-selected node's first tap.
 */
import React from 'react';
import type { Artboard, SceneNode } from '../types';

const NAT_W = 520;
const NAT_H = 325;
const BAR_H = 46; // title-bar strip in natural px, used for drag when selected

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

const LkFrame: React.FC<{ node: SceneNode }> = ({ node }) => {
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

  const handleDown = (node: SceneNode) => (e: React.PointerEvent) => {
    onSelectIds([node.id]);
    e.stopPropagation();
    dragRef.current = { id: node.id, sx: e.clientX, sy: e.clientY, ox: node.x, oy: node.y, lx: e.clientX, ly: e.clientY, moved: false };
    window.addEventListener('pointermove', handleMove, true);
    window.addEventListener('pointerup', handleUp, true);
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
                borderRadius: node.cornerRadius ? `${node.cornerRadius}px` : undefined,
                overflow: 'hidden',
                background: '#141414',
              }}
            >
              <LkFrame node={node} />
              {selected ? (
                <div
                  onPointerDown={handleDown(node)}
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    right: 0,
                    height: `${(BAR_H / NAT_H) * 100}%`,
                    pointerEvents: 'auto',
                    touchAction: 'none',
                    cursor: 'grab',
                  }}
                />
              ) : (
                <div
                  onPointerDown={handleDown(node)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'auto',
                    touchAction: 'none',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
