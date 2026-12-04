/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LKLayer: mounts LandingKit (designprompts.dev) items as REAL rendered
 * components. Each node carrying lkSlug shows the item's bundled live-preview
 * window (real markup, real CSS, real type) aligned with the camera transform.
 * Pointer events stay with the board: select, move and edit the node itself.
 */
import React from 'react';
import type { Artboard, SceneNode } from '../types';

const NAT_W = 520;
const NAT_H = 325;

interface LKLayerProps {
  nodes: SceneNode[];
  viewport: { panX: number; panY: number; zoom: number };
  artboard: Artboard;
  canvasSize: { w: number; h: number };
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
      }}
    />
  );
};

export const LKLayer: React.FC<LKLayerProps> = ({ nodes, viewport, artboard, canvasSize }) => {
  const lkNodes = nodes.filter((n) => (n as { lkSlug?: string }).lkSlug);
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
          }px) scale(${viewport.zoom}) translate(${-artboard.width / 2}px, ${-artboard.height / 2}px)`,
        }}
      >
        {lkNodes.map((node) => {
          const slug = (node as { lkSlug?: string }).lkSlug;
          const sx = node.width / NAT_W;
          const sy = node.height / NAT_H;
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
                pointerEvents: 'none',
                borderRadius: node.cornerRadius ? `${node.cornerRadius}px` : undefined,
                overflow: 'hidden',
                background: '#141414',
              }}
            >
              <LkFrame node={node} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
