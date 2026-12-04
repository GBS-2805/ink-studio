/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Drawn schematic previews for the LandingKit catalogue items
 * (designprompts.dev/landingkit). Light panel, schematic shapes, one kit
 * accent. Pure SVG, no assets.
 */
import React from 'react';

const WHITE = '#FFFFFF';
const DARK = '#26262B';
const GREY = '#B9B3A6';
const SOFT = '#DDD6C9';
const OUT = '#8A8478';

type Prim =
  | { t: 'r'; x: number; y: number; w: number; h: number; f?: string; rx?: number; s?: string; sw?: number; dash?: string }
  | { t: 'c'; cx: number; cy: number; r: number; f?: string; s?: string; sw?: number; dash?: string }
  | { t: 'l'; x1: number; y1: number; x2: number; y2: number; f: string; w?: number };

const R = (x: number, y: number, w: number, h: number, f?: string, rx?: number, s?: string, sw?: number, dash?: string): Prim => ({ t: 'r', x, y, w, h, f, rx, s, sw, dash });
const C = (cx: number, cy: number, r: number, f?: string, s?: string, sw?: number, dash?: string): Prim => ({ t: 'c', cx, cy, r, f, s, sw, dash });
const L = (x1: number, y1: number, x2: number, y2: number, f: string, w = 2): Prim => ({ t: 'l', x1, y1, x2, y2, f, w });

const card = (x: number, y: number, w: number, h: number): Prim[] => [R(x, y, w, h, WHITE, 5)];

export const DOTS = ['#EB631B', '#F5C518', '#3AA76D', '#4CC9C0', '#2563EB', '#7C5CFF', '#E85D9E'];

export function KitDots() {
  return (
    <span className="flex gap-1 shrink-0">
      {DOTS.map((c) => (
        <span key={c} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c }} />
      ))}
    </span>
  );
}

const KINDS: Record<string, (A: string) => Prim[]> = {
  button: (A) => [...card(45, 32, 70, 26), R(57, 41, 46, 8, A, 4)],
  input: (A) => [...card(38, 30, 84, 26), L(46, 50, 96, 50, GREY, 2.5), L(46, 50, 58, 50, DARK, 2.5)],
  select: () => [...card(38, 30, 84, 26), L(46, 43, 80, 43, GREY, 2.5), L(106, 40, 112, 46, GREY, 2), L(112, 46, 118, 40, GREY, 2)],
  switch: (A) => [R(38, 36, 32, 18, SOFT, 9), C(47, 45, 6, WHITE), R(92, 36, 32, 18, A, 9), C(117, 45, 6, WHITE)],
  checkbox: (A) => [
    R(38, 30, 14, 14, WHITE, 3, OUT), L(41, 37, 44, 40, DARK, 2), L(44, 40, 50, 33, DARK, 2),
    R(38, 50, 14, 14, WHITE, 3, OUT), R(98, 30, 14, 14, A, 3),
    L(101, 37, 104, 40, DARK, 2), L(104, 40, 110, 33, DARK, 2),
  ],
  badge: () => [R(28, 38, 24, 14, WHITE, 7, OUT), R(56, 38, 24, 14, WHITE, 7, OUT), R(84, 38, 24, 14, WHITE, 7, OUT), R(112, 38, 24, 14, WHITE, 7, OUT)],
  avatar: () => [C(56, 45, 11, '#C9C2B6'), R(74, 36, 44, 5, GREY, 2.5), R(74, 46, 30, 4, SOFT, 2)],
  tabs: (A) => [R(34, 30, 28, 10, A, 5), R(66, 30, 28, 10, WHITE, 5, OUT), R(98, 30, 28, 10, WHITE, 5, OUT), L(34, 48, 126, 48, SOFT, 2)],
  table: (A) => [
    R(24, 22, 112, 50, WHITE, 4), R(30, 28, 40, 5, GREY, 2.5),
    L(30, 44, 104, 44, SOFT, 2), R(108, 40, 8, 8, A, 1.5),
    L(30, 54, 104, 54, SOFT, 2), R(108, 50, 8, 8, A, 1.5),
    L(30, 64, 104, 64, SOFT, 2), R(108, 60, 8, 8, A, 1.5),
  ],
  dialog: (A) => [...card(45, 22, 70, 46), R(53, 30, 40, 4, GREY, 2), R(53, 38, 28, 4, SOFT, 2), R(53, 52, 26, 10, DARK, 5)],
  toast: (A) => [R(24, 32, 112, 20, WHITE, 5), C(34, 42, 3.5, A), R(44, 39, 52, 4, GREY, 2), R(120, 39, 10, 6, SOFT, 1.5)],
  card: (A) => [...card(40, 22, 80, 50), R(48, 30, 48, 5, GREY, 2.5), R(48, 40, 34, 4, SOFT, 2), R(48, 56, 28, 11, DARK, 5.5)],
  textarea: () => [...card(38, 26, 84, 42), R(46, 34, 60, 4, GREY, 2), R(46, 42, 48, 4, SOFT, 2), R(46, 50, 56, 4, SOFT, 2)],
  'radio-group': (A) => [C(46, 36, 6, WHITE, OUT), R(58, 33, 50, 5, GREY, 2.5), C(46, 54, 6, A), R(58, 51, 50, 5, SOFT, 2.5)],
  slider: (A) => [R(30, 44, 100, 5, SOFT, 2.5), R(30, 44, 46, 5, A, 2.5), C(76, 46.5, 6, WHITE, OUT)],
  'number-field': () => [...card(48, 32, 64, 26), L(56, 45, 62, 45, GREY, 2), L(98, 42, 104, 48, GREY, 2), L(98, 48, 104, 42, GREY, 2), L(80, 38, 80, 52, SOFT, 2)],
  'segmented-control': (A) => [R(32, 36, 96, 18, WHITE, 9, OUT), R(34, 38, 30, 14, A, 7), L(72, 45, 84, 45, GREY, 2), L(96, 45, 108, 45, GREY, 2)],
  combobox: (A) => [...card(38, 26, 84, 20), L(106, 34, 110, 38, GREY, 2), L(110, 38, 114, 34, GREY, 2), R(38, 52, 84, 8, WHITE, 3, OUT), R(38, 62, 84, 8, WHITE, 3, OUT)],
  link: (A) => [R(50, 40, 44, 5, A, 2.5), L(50, 52, 94, 52, SOFT, 2)],
  breadcrumb: (A) => [R(30, 40, 28, 10, WHITE, 5, OUT), R(66, 40, 28, 10, WHITE, 5, OUT), R(102, 40, 28, 10, A, 5), L(60, 45, 64, 45, GREY, 2), L(96, 45, 100, 45, GREY, 2)],
  pagination: (A) => [R(46, 40, 12, 10, WHITE, 3, OUT), R(62, 40, 12, 10, A, 3), R(78, 40, 12, 10, WHITE, 3, OUT), R(94, 40, 12, 10, WHITE, 3, OUT), R(110, 40, 12, 10, WHITE, 3, OUT)],
  menu: (A) => [...card(48, 20, 64, 52), R(56, 30, 40, 4, GREY, 2), R(56, 40, 40, 4, GREY, 2), R(56, 50, 40, 4, A, 2), R(56, 60, 40, 4, GREY, 2)],
  popover: (A) => [...card(36, 30, 88, 40), R(44, 40, 60, 4, GREY, 2), R(44, 50, 44, 4, SOFT, 2), R(96, 58, 20, 8, A, 4)],
  tooltip: () => [R(40, 32, 80, 18, DARK, 4), R(76, 50, 8, 6, DARK), R(50, 40, 44, 4, '#F4EFE6', 2)],
  drawer: (A) => [R(96, 8, 56, 74, WHITE, 4), R(104, 18, 40, 4, GREY, 2), R(104, 28, 32, 4, SOFT, 2), R(104, 60, 24, 12, A, 6)],
  accordion: (A) => [
    R(30, 26, 100, 14, WHITE, 3, OUT), L(36, 33, 90, 33, GREY, 2), L(118, 29, 122, 33, GREY, 2), L(122, 33, 118, 37, GREY, 2),
    R(30, 44, 100, 14, WHITE, 3, OUT), L(36, 51, 90, 51, SOFT, 2),
    R(30, 62, 100, 14, WHITE, 3, OUT), L(36, 69, 90, 69, SOFT, 2),
  ],
  'icon-button': () => [R(66, 33, 28, 24, WHITE, 6, OUT), L(76, 45, 84, 45, GREY, 2.5), L(80, 41, 80, 49, GREY, 2.5)],
  'button-group': (A) => [R(40, 36, 80, 18, WHITE, 9, OUT), R(42, 38, 36, 14, A, 7), L(88, 45, 108, 45, GREY, 2)],
  chip: () => [R(34, 38, 28, 14, WHITE, 7, OUT), R(66, 38, 28, 14, DARK, 7), R(98, 38, 28, 14, WHITE, 7, OUT)],
  kbd: () => [R(50, 36, 22, 18, WHITE, 4, OUT), R(88, 36, 22, 18, WHITE, 4, OUT), L(76, 45, 84, 45, GREY, 2)],
  separator: () => [L(30, 45, 130, 45, SOFT, 2)],
  progress: (A) => [R(24, 36, 112, 6, SOFT, 3), R(24, 36, 45, 6, A, 3), R(24, 50, 112, 6, SOFT, 3), R(24, 50, 112, 6, DARK, 3)],
  skeleton: () => [R(40, 26, 80, 10, SOFT, 3), R(40, 42, 60, 10, SOFT, 3), R(40, 58, 72, 10, SOFT, 3)],
  'empty-state': () => [C(80, 38, 14, WHITE, OUT, 1.4, '4 3'), R(58, 60, 44, 5, SOFT, 2.5), R(66, 68, 28, 4, SOFT, 2)],
  alert: (A) => [R(26, 34, 108, 22, WHITE, 5), C(36, 45, 4, A), R(48, 40, 60, 4, GREY, 2), R(48, 48, 40, 4, SOFT, 2)],
  'code-block': (A) => [R(30, 24, 100, 44, DARK, 5), R(38, 32, 30, 4, A, 2), R(38, 40, 56, 4, '#C9C2B6', 2), R(38, 48, 44, 4, SOFT, 2), R(38, 56, 36, 4, '#C9C2B6', 2)],
  prose: () => [R(30, 26, 100, 5, GREY, 2.5), R(30, 36, 100, 4, SOFT, 2), R(30, 44, 92, 4, SOFT, 2), R(30, 52, 100, 4, SOFT, 2), R(30, 60, 64, 4, SOFT, 2)],
  'sidebar-nav': (A) => [R(24, 18, 32, 56, WHITE, 4), R(30, 26, 20, 6, A, 2), R(30, 38, 20, 4, GREY, 2), R(30, 48, 20, 4, GREY, 2), R(62, 26, 70, 6, GREY, 3), R(62, 38, 70, 4, SOFT, 2), R(62, 48, 50, 4, SOFT, 2)],
  'top-bar': (A) => [R(20, 22, 120, 12, WHITE, 4), C(28, 28, 3, A), R(40, 26, 40, 4, GREY, 2), R(112, 25, 20, 6, SOFT, 3), R(20, 42, 56, 30, WHITE, 4), R(84, 42, 56, 30, WHITE, 4)],
  'profile-form': (A) => [R(36, 20, 88, 54, WHITE, 4), C(50, 32, 7, '#C9C2B6'), R(66, 30, 40, 4, GREY, 2), R(44, 46, 72, 5, SOFT, 2), R(44, 56, 72, 5, SOFT, 2), R(44, 66, 28, 8, A, 4)],
  'keys-table': (A) => [
    R(22, 24, 116, 44, WHITE, 4), R(28, 30, 34, 4, GREY, 2.5),
    L(28, 42, 100, 42, SOFT, 2), R(106, 39, 18, 7, A, 1.5),
    L(28, 52, 100, 52, SOFT, 2), R(106, 49, 18, 7, A, 1.5),
    L(28, 62, 100, 62, SOFT, 2),
  ],
  stats: (A) => [R(24, 26, 34, 38, WHITE, 4), R(64, 26, 34, 38, WHITE, 4), R(104, 26, 34, 38, WHITE, 4), R(30, 40, 22, 8, DARK, 2), R(70, 44, 22, 8, A, 2), R(110, 40, 22, 8, DARK, 2)],
  hero: (A) => [R(24, 24, 30, 8, A, 4), R(24, 38, 90, 10, DARK, 3), R(24, 52, 70, 5, SOFT, 2), R(24, 62, 34, 10, A, 5), R(64, 62, 34, 10, WHITE, 5, OUT)],
  pricing: (A) => [R(30, 24, 46, 52, WHITE, 4, OUT), R(84, 24, 46, 52, WHITE, 4), R(92, 32, 30, 5, A, 2.5), R(92, 44, 30, 4, SOFT, 2), R(92, 52, 30, 4, SOFT, 2), R(92, 62, 24, 9, A, 4.5)],
  auth: (A) => [R(50, 18, 60, 56, WHITE, 5), R(58, 26, 44, 5, GREY, 2.5), R(58, 38, 44, 7, SOFT, 2), R(58, 50, 44, 7, SOFT, 2), R(58, 62, 44, 8, A, 4)],
  bento: (A) => [R(24, 22, 70, 30, WHITE, 4), R(98, 22, 38, 30, WHITE, 4), R(104, 30, 20, 6, A, 2), R(24, 56, 38, 18, WHITE, 4), R(66, 56, 70, 18, WHITE, 4)],
  'product-grid': (A) => [R(30, 22, 44, 26, WHITE, 4), R(86, 22, 44, 26, WHITE, 4), R(30, 54, 44, 20, WHITE, 4), R(86, 54, 44, 20, WHITE, 4), R(38, 62, 20, 6, A, 2), R(94, 62, 20, 6, SOFT, 2)],
  footer: () => [R(20, 30, 120, 34, WHITE, 4), R(28, 38, 30, 5, GREY, 2.5), R(28, 48, 30, 4, SOFT, 2), R(70, 38, 20, 4, SOFT, 2), R(70, 46, 20, 4, SOFT, 2), R(100, 38, 20, 4, SOFT, 2), R(100, 46, 20, 4, SOFT, 2)],
  faq: () => [
    R(30, 22, 100, 16, WHITE, 3, OUT), L(36, 30, 90, 30, GREY, 2), L(118, 26, 122, 30, GREY, 2), L(122, 30, 118, 34, GREY, 2),
    R(30, 42, 100, 16, WHITE, 3, OUT), L(36, 50, 90, 50, SOFT, 2),
    R(30, 62, 100, 16, WHITE, 3, OUT), L(36, 70, 90, 70, SOFT, 2),
  ],
  contact: (A) => [R(40, 20, 80, 54, WHITE, 4), R(48, 28, 64, 6, SOFT, 2), R(48, 40, 64, 6, SOFT, 2), R(48, 52, 64, 10, SOFT, 2), R(48, 66, 26, 8, A, 4)],
  waitlist: (A) => [R(34, 30, 92, 34, WHITE, 4), R(42, 38, 50, 6, GREY, 2), R(42, 50, 34, 8, SOFT, 2), R(80, 50, 22, 8, A, 4)],
  'settings-screen': (A) => [
    R(30, 16, 100, 58, WHITE, 4),
    R(38, 26, 44, 5, SOFT, 2.5), R(100, 23, 22, 10, A, 5),
    R(38, 40, 44, 5, SOFT, 2.5), R(100, 37, 22, 10, SOFT, 5),
    R(38, 54, 44, 5, SOFT, 2.5), R(100, 51, 22, 10, SOFT, 5),
    R(38, 68, 44, 5, SOFT, 2.5), R(100, 65, 22, 10, SOFT, 5),
  ],
  overview: (A) => [R(24, 20, 52, 28, WHITE, 4), R(32, 34, 24, 7, DARK, 2), R(84, 20, 8, 34, A, 2), R(96, 28, 8, 26, '#C9C2B6', 2), R(108, 36, 8, 18, '#C9C2B6', 2), R(120, 24, 8, 30, DARK, 2)],
  inbox: () => [
    R(24, 18, 112, 58, WHITE, 4),
    C(34, 30, 4, '#C9C2B6'), R(44, 27, 60, 5, GREY, 2),
    C(34, 44, 4, SOFT), R(44, 41, 50, 5, SOFT, 2),
    C(34, 58, 4, SOFT), R(44, 55, 66, 5, SOFT, 2),
  ],
};

function generic(slug: string): (A: string) => Prim[] {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h += slug.charCodeAt(i);
  const v = h % 3;
  if (v === 0) {
    return (A) => [R(30, 26, 100, 8, DARK, 3), R(30, 40, 70, 5, SOFT, 2.5), R(30, 52, 26, 9, A, 4.5), R(62, 52, 26, 9, WHITE, 4.5, OUT)];
  }
  if (v === 1) {
    return (A) => [R(30, 24, 30, 44, WHITE, 4), R(65, 24, 30, 44, WHITE, 4), R(100, 24, 30, 44, WHITE, 4), R(65, 24, 30, 10, A, 4)];
  }
  return (A) => [R(30, 24, 100, 12, WHITE, 3), R(30, 40, 100, 12, WHITE, 3), R(30, 56, 100, 12, WHITE, 3), R(30, 24, 20, 12, A, 3)];
}

export function KitPreview({ slug, accent }: { slug: string; accent: string }) {
  const draw = KINDS[slug] ?? generic(slug);
  const prims = draw(accent);
  return (
    <>
      <rect x="0" y="0" width="160" height="90" fill="#F4EFE6" />
      {prims.map((p, i) =>
        p.t === 'r' ? (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx ?? 2} fill={p.f ?? 'none'} stroke={p.s} strokeWidth={p.sw ?? (p.s ? 1.4 : 0)} strokeDasharray={p.dash} />
        ) : p.t === 'c' ? (
          <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.f ?? 'none'} stroke={p.s} strokeWidth={p.sw ?? (p.s ? 1.4 : 0)} strokeDasharray={p.dash} />
        ) : (
          <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.f} strokeWidth={p.w ?? 2} strokeLinecap="round" />
        ),
      )}
    </>
  );
}
