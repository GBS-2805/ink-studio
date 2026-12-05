/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Real kit blocks for the LandingKit catalogue. Every catalogue item drops as
 * an actual editable node composition (rects, text, icon paths on the page),
 * never a preview-card stand-in: select any part and change its type, color
 * or icon in the inspector. Kit flavors: industrial, terminal, bauhaus,
 * cyberpunk.
 */
import { ICON_CATALOG } from './iconCatalog';
import { uid } from './vectorMath';
import type { DesignTokens, SceneNode } from '../types';

export type KitFlavor = 'industrial' | 'terminal' | 'bauhaus' | 'cyberpunk';

interface KitStyle {
  surface: string;
  surface2: string;
  ink: string;
  mut: string;
  accent: string;
  accent2: string;
  accentInk: string;
  border: string;
  sw: number;
  radius: number;
  head: string;
  body: string;
  mono: string;
  caps: boolean;
  dark: boolean;
}

const STYLES: Record<KitFlavor, KitStyle> = {
  industrial: {
    surface: '#EDEDEF', surface2: '#DFE0E4', ink: '#17171C', mut: '#6D6D78',
    accent: '#2450E8', accent2: '#17171C', accentInk: '#FFFFFF',
    border: '#C3C4CC', sw: 1.5, radius: 4, head: 'Oswald', body: 'DM Sans',
    mono: 'JetBrains Mono', caps: true, dark: false,
  },
  terminal: {
    surface: '#0C120D', surface2: '#142017', ink: '#D3F5D9', mut: '#6F9179',
    accent: '#4FE08A', accent2: '#8AD9FF', accentInk: '#06110B',
    border: '#23412F', sw: 1.2, radius: 0, head: 'JetBrains Mono', body: 'JetBrains Mono',
    mono: 'JetBrains Mono', caps: false, dark: true,
  },
  bauhaus: {
    surface: '#F4EFE4', surface2: '#E7DFCD', ink: '#161616', mut: '#6B675C',
    accent: '#D8452C', accent2: '#2A4BD7', accentInk: '#FFFFFF',
    border: '#161616', sw: 2.5, radius: 0, head: 'Space Grotesk', body: 'Space Grotesk',
    mono: 'JetBrains Mono', caps: true, dark: false,
  },
  cyberpunk: {
    surface: '#0B0B14', surface2: '#151530', ink: '#ECEBF6', mut: '#8B8BB4',
    accent: '#FF3DCB', accent2: '#2BE0FF', accentInk: '#0B0B14',
    border: '#2C2C4E', sw: 1.4, radius: 0, head: 'Space Grotesk', body: 'Space Grotesk',
    mono: 'JetBrains Mono', caps: true, dark: true,
  },
};

type C = { x: number; y: number };
type O = Partial<SceneNode> & { name?: string };

const rect = (x: number, y: number, w: number, h: number, fill: string, o: O = {}): SceneNode => ({
  id: uid('blk'),
  name: o.name || 'Shape',
  type: 'rect',
  x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h),
  rotation: 0, scaleX: 1, scaleY: 1, fill,
  stroke: o.stroke || 'transparent', strokeWidth: o.strokeWidth || 0,
  opacity: o.opacity ?? 1, blendMode: 'normal', visible: true, locked: false,
  cornerRadius: o.cornerRadius || 0, effects: [], keyframes: {}, staggerMs: 0,
});

const txt = (x: number, y: number, w: number, text: string, size: number, o: O & { caps?: boolean } = {}): SceneNode => ({
  id: uid('blk'),
  name: o.name || text.slice(0, 20) || 'Label',
  type: 'text',
  x: Math.round(x), y: Math.round(y), width: Math.round(w), height: o.height || Math.round(size * 1.4),
  rotation: 0, scaleX: 1, scaleY: 1,
  fill: o.fill || '#17171C', textColor: o.fill || '#17171C',
  stroke: 'transparent', strokeWidth: 0, opacity: o.opacity ?? 1, blendMode: 'normal',
  visible: true, locked: false,
  text: o.caps ? text.toUpperCase() : text,
  fontSize: size, fontWeight: o.fontWeight || 500, fontFamily: o.fontFamily || 'DM Sans',
  effects: [], keyframes: {}, staggerMs: 0,
});

/* Icon path on the 24-grid catalog: node keeps the 96-unit natural box and
   scales down around it, so the catalog anchors (and icon swap) stay intact. */
const icn = (x: number, y: number, size: number, iconId: string, color: string, o: O = {}): SceneNode | null => {
  const e = ICON_CATALOG.find((i) => i.id === iconId);
  if (!e) return null;
  const off = 48 - size / 2;
  return {
    id: uid('blk'),
    name: o.name || e.name,
    type: 'path',
    x: Math.round(x - off), y: Math.round(y - off), width: 96, height: 96,
    rotation: 0, scaleX: size / 96, scaleY: size / 96,
    fill: 'transparent', stroke: color, strokeWidth: 8,
    opacity: o.opacity ?? 1, blendMode: 'normal', visible: true, locked: false,
    cornerRadius: 0, closed: false, anchors: e.anchors, iconId: e.id,
    effects: [], keyframes: {}, staggerMs: 0,
  };
};

const line = (x: number, y: number, w: number, color: string, sw: number, o: O = {}): SceneNode => ({
  id: uid('blk'),
  name: o.name || 'Rule',
  type: 'line',
  x: Math.round(x), y: Math.round(y), width: Math.round(w), height: 0,
  rotation: 0, scaleX: 1, scaleY: 1, fill: 'transparent', stroke: color, strokeWidth: sw,
  opacity: o.opacity ?? 1, blendMode: 'normal', visible: true, locked: false,
  effects: [], keyframes: {}, staggerMs: 0,
});

const clean = (nodes: (SceneNode | null)[]): SceneNode[] => nodes.filter((n): n is SceneNode => !!n);

/* ---------- shared composites ---------- */

const frame = (S: KitStyle, ox: number, oy: number, w: number, h: number, fill?: string, o: O = {}): SceneNode =>
  rect(ox, oy, w, h, fill || S.surface, {
    stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius,
    name: o.name || 'Block frame', ...o,
  });

const btn = (S: KitStyle, x: number, y: number, w: number, h: number, label: string, variant: 'solid' | 'ghost' | 'accent2' = 'solid'): SceneNode[] => {
  const solid = variant === 'solid';
  const fillBg = variant === 'accent2' ? S.accent2 : solid ? S.accent : S.surface;
  const ink = variant === 'ghost' ? S.ink : S.accentInk;
  const size = Math.max(10, Math.min(13, Math.round(h * 0.32)));
  const tw = Math.round(label.length * size * (S.caps ? 0.68 : 0.58));
  return clean([
    rect(x, y, w, h, fillBg, {
      stroke: variant === 'ghost' ? S.ink : 'transparent', strokeWidth: variant === 'ghost' ? S.sw : 0,
      cornerRadius: S.radius, name: 'Button surface',
    }),
    txt(x + w / 2 - tw / 2, y + h / 2 - size * 0.7, tw + 4, label, size, {
      color: ink, weight: 600, font: S.caps ? S.head : S.body, caps: S.caps, name: 'Button label',
    }),
  ]);
};

const field = (S: KitStyle, x: number, y: number, w: number, h: number, placeholder: string, iconId?: string): SceneNode[] =>
  clean([
    rect(x, y, w, h, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Field' }),
    iconId ? icn(x + 12, y + h / 2 - 7, 14, iconId, S.mut) : null,
    txt(x + (iconId ? 34 : 12), y + h / 2 - 8, w - 40, placeholder, 11, { color: S.mut, name: 'Placeholder' }),
  ]);

const navLinks = (S: KitStyle, x: number, y: number, links: string[], gap = 16): SceneNode[] => {
  const out: SceneNode[] = [];
  let cx = x;
  for (const l of links) {
    out.push(txt(cx, y, Math.round(l.length * 8.4), l, 11, { color: S.mut, font: S.body, name: 'Nav link' }));
    cx += Math.round(l.length * 8.4) + gap;
  }
  return out;
};

const chip = (S: KitStyle, x: number, y: number, label: string, active = false): SceneNode[] => {
  const w = Math.round(label.length * 7.6 + 22);
  return clean([
    rect(x, y, w, 24, active ? S.accent : S.surface2, {
      stroke: active ? 'transparent' : S.border, strokeWidth: S.sw, cornerRadius: S.radius + 8, name: 'Chip surface',
    }),
    txt(x + 11, y + 5, w - 20, label, 10, { color: active ? S.accentInk : S.ink, font: S.mono, name: 'Chip label' }),
  ]);
};

const checkRow = (S: KitStyle, x: number, y: number, label: string, on: boolean): SceneNode[] =>
  clean([
    rect(x, y, 16, 16, on ? S.accent : S.surface2, { stroke: on ? 'transparent' : S.border, strokeWidth: S.sw, cornerRadius: Math.min(3, S.radius), name: 'Checkbox' }),
    on ? icn(x + 2, y + 2, 12, 'check', S.accentInk) : null,
    txt(x + 26, y, Math.round(label.length * 7.4), label, 11, { color: S.ink, name: 'Check label' }),
  ]);

const menuRow = (S: KitStyle, x: number, y: number, w: number, iconId: string, label: string, active = false): SceneNode[] =>
  clean([
    rect(x, y, w, 30, active ? S.surface2 : 'transparent', { cornerRadius: Math.min(6, S.radius), name: 'Menu row' }),
    icn(x + 10, y + 8, 14, iconId, active ? S.accent : S.mut),
    txt(x + 34, y + 8, w - 44, label, 11, { color: active ? S.ink : S.mut, name: 'Menu label' }),
  ]);

const priceCol = (S: KitStyle, x: number, y: number, w: number, h: number, name: string, price: string, feats: string[], featured: boolean): SceneNode[] => {
  const out: SceneNode[] = [
    rect(x, y, w, h, featured ? S.surface2 : S.surface, {
      stroke: featured ? S.accent : S.border, strokeWidth: featured ? S.sw + 0.8 : S.sw, cornerRadius: S.radius, name: 'Price card',
    }),
    txt(x + 14, y + 12, w - 28, name, 11, { color: S.mut, font: S.mono, name: 'Price tier' }),
    txt(x + 14, y + 30, w - 28, price, 26, { color: S.ink, weight: 700, font: S.head, name: 'Price' }),
  ];
  feats.forEach((f, i) => {
    out.push(...clean([
      icn(x + 14, y + 70 + i * 18, 10, 'check', S.accent),
      txt(x + 30, y + 68 + i * 18, w - 42, f, 10, { color: S.mut, name: 'Price feature' }),
    ]));
  });
  out.push(...btn(S, x + 14, y + h - 40, w - 28, 30, 'Choose', featured ? 'solid' : 'ghost'));
  return out;
};

const statCol = (S: KitStyle, x: number, y: number, w: number, value: string, label: string): SceneNode[] => [
  txt(x, y, w, value, 30, { color: S.accent, weight: 700, font: S.head, name: 'Stat value' }),
  txt(x, y + 34, w, label, 10, { color: S.mut, font: S.mono, caps: S.caps, name: 'Stat label' }),
];

const quoteCard = (S: KitStyle, x: number, y: number, w: number, h: number, quote: string, who: string): SceneNode[] => [
  rect(x, y, w, h, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Quote card' }),
  txt(x + 14, y + 12, w - 28, quote, 11, { color: S.ink, weight: 500, font: S.body, name: 'Quote' }),
  icn(x + 14, y + h - 28, 16, 'circle', S.accent),
  txt(x + 36, y + h - 27, w - 48, who, 10, { color: S.mut, font: S.mono, name: 'Quote source' }),
];

const faqRow = (S: KitStyle, x: number, y: number, w: number, q: string, open: boolean): SceneNode[] => {
  const h = open ? 64 : 36;
  return clean([
    rect(x, y, w, h, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'FAQ row' }),
    txt(x + 14, y + 10, w - 44, q, 12, { color: S.ink, weight: 600, font: S.body, name: 'FAQ question' }),
    icn(x + w - 28, y + 11, 14, open ? 'chevron-up' : 'chevron-down', S.mut),
    open ? txt(x + 14, y + 32, w - 28, 'We ship weekly. Every plan includes updates, uptime monitoring and email support.', 10, { color: S.mut, name: 'FAQ answer' }) : null,
  ]);
};

const footerCol = (S: KitStyle, x: number, y: number, title: string, links: string[]): SceneNode[] => {
  const out: SceneNode[] = [txt(x, y, 120, title, 10, { color: S.ink, weight: 600, font: S.mono, caps: S.caps, name: 'Footer col title' })];
  links.forEach((l, i) => out.push(txt(x, y + 22 + i * 17, 140, l, 10, { color: S.mut, name: 'Footer link' })));
  return out;
};

const bigVisual = (S: KitStyle, x: number, y: number, w: number, h: number): SceneNode[] => [
  rect(x, y, w, h, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Visual panel' }),
  icn(x + w / 2 - 14, y + h / 2 - 14, 28, 'image', S.mut),
  txt(x + 12, y + h - 22, w - 24, 'IMAGES / 04:03', 9, { color: S.mut, font: S.mono, name: 'Visual meta' }),
];

const estLines = (text: string, size: number, w: number, caps = false): number => {
  const cpl = Math.max(8, Math.floor(w / (size * (caps ? 0.68 : 0.56))));
  return Math.max(1, Math.ceil(text.length / cpl));
};

const headBlock = (S: KitStyle, x: number, y: number, w: number, kicker: string, title: string, body?: string, titleSize = 26): SceneNode[] => {
  const lines = estLines(title, titleSize, w, S.caps);
  const headH = lines * titleSize * 1.28;
  return [
    txt(x, y, w, kicker, 10, { color: S.accent, font: S.mono, caps: true, name: 'Kicker' }),
    txt(x, y + 18, w, title, titleSize, { color: S.ink, weight: 700, font: S.head, caps: S.caps, name: 'Headline', height: Math.round(headH) }),
    ...(body ? [txt(x, y + 18 + headH + 8, w, body, 11, { color: S.mut, font: S.body, name: 'Body copy' })] : []),
  ];
};

/* ---------- slug builders: every catalogue item is a real composition ---------- */

type Builder = (S: KitStyle, c: C, maxW: number) => SceneNode[];

const W = (want: number, maxW: number) => Math.min(want, maxW);

const SLUGS: Record<string, Builder> = {
  button: (S, c, m) => { const w = W(150, m); return btn(S, c.x - w / 2, c.y - 18, w, 36, 'Get started', 'solid'); },
  'button-group': (S, c, m) => {
    const w = W(240, m); const bw = Math.round((w - 10) / 2);
    return [...btn(S, c.x - w / 2, c.y - 18, bw, 36, 'Get started', 'solid'), ...btn(S, c.x - w / 2 + bw + 10, c.y - 18, bw, 36, 'Docs', 'ghost')];
  },
  'icon-button': (S, c, m) => { const s = 40; return clean([rect(c.x - s / 2, c.y - s / 2, s, s, S.accent, { cornerRadius: S.radius, name: 'Icon button' }), icn(c.x - 9, c.y - 9, 18, 'arrow-right', S.accentInk)]); },
  link: (S, c, m) => { const t = 'Read the docs'; const w = W(140, m); return clean([
    txt(c.x - w / 2, c.y - 9, w, t, 12, { color: S.accent, font: S.body, name: 'Link' }),
    line(c.x - w / 2, c.y + 12, w, S.accent, 1.4),
    icn(c.x + w / 2 - 16, c.y - 7, 14, 'arrow-up-right', S.accent),
  ]); },
  kbd: (S, c, m) => { const w = W(64, m); return clean([
    rect(c.x - w / 2, c.y - 14, w, 28, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Key cap' }),
    txt(c.x - 12, c.y - 7, w, 'K', 12, { color: S.ink, font: S.mono, name: 'Key label' }),
  ]); },
  chip: (S, c, m) => chip(S, c.x - 42, c.y - 12, 'Design system', true),
  badge: (S, c, m) => { const w = W(74, m); return clean([
    rect(c.x - w / 2, c.y - 11, w, 22, S.accent, { cornerRadius: 11, name: 'Badge' }),
    txt(c.x - w / 2 + 12, c.y - 6, w - 20, 'BETA', 9, { color: S.accentInk, font: S.mono, caps: true, name: 'Badge label' }),
  ]); },
  avatar: (S, c, m) => { const s = 48; return clean([
    rect(c.x - s / 2, c.y - s / 2, s, s, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: s / 2, name: 'Avatar ring' }),
    icn(c.x - 10, c.y - 10, 20, 'user', S.mut),
  ]); },
  input: (S, c, m) => { const w = W(220, m); return field(S, c.x - w / 2, c.y - 17, w, 34, 'Email address', 'mail'); },
  textarea: (S, c, m) => { const w = W(260, m); return [...field(S, c.x - w / 2, c.y - 30, w, 60, 'Tell us about the project'), txt(c.x - w / 2 + 12, c.y + 6, w - 24, '256 characters left', 9, { color: S.mut, font: S.mono, name: 'Char count' })]; },
  'number-field': (S, c, m) => { const w = W(190, m); return clean([
    rect(c.x - w / 2, c.y - 17, w, 34, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Number field' }),
    txt(c.x - w / 2 + 12, c.y - 7, 60, '04', 12, { color: S.ink, font: S.mono, name: 'Field value' }),
    line(c.x + w / 2 - 34, c.y - 17, 0.01, S.border, S.sw, { name: 'Stepper rule' }),
    icn(c.x + w / 2 - 24, c.y - 12, 10, 'plus', S.mut), icn(c.x + w / 2 - 24, c.y + 4, 10, 'minus', S.mut),
  ]); },
  select: (S, c, m) => { const w = W(200, m); return clean([
    rect(c.x - w / 2, c.y - 17, w, 34, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Select' }),
    txt(c.x - w / 2 + 12, c.y - 7, w - 40, 'Enterprise', 11, { color: S.ink, name: 'Selected value' }),
    icn(c.x + w / 2 - 24, c.y - 7, 14, 'chevron-down', S.mut),
  ]); },
  combobox: (S, c, m) => { const w = W(210, m); const ox = c.x - w / 2; return clean([
    ...field(S, ox, c.y - 30, w, 32, 'Search regions…', 'search'),
    rect(ox, c.y + 8, w, 66, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Dropdown panel' }),
    txt(ox + 12, c.y + 16, w - 24, 'eu-west-1 · Dublin', 10, { color: S.ink, name: 'Option 1' }),
    txt(ox + 12, c.y + 36, w - 24, 'us-east-2 · Ohio', 10, { color: S.mut, name: 'Option 2' }),
    line(ox + 10, c.y + 33, w - 20, S.border, 1),
  ]); },
  switch: (S, c, m) => clean([
    rect(c.x - 24, c.y - 12, 48, 24, S.accent, { cornerRadius: 12, name: 'Switch track' }),
    rect(c.x + 6, c.y - 10, 20, 20, S.accentInk, { cornerRadius: 10, name: 'Switch knob' }),
  ]),
  checkbox: (S, c, m) => checkRow(S, c.x - 60, c.y - 8, 'Send me updates', true),
  'radio-group': (S, c, m) => [
    ...clean([rect(c.x - 60, c.y - 22, 15, 15, S.surface2, { stroke: S.accent, strokeWidth: 2, cornerRadius: 8, name: 'Radio on' }), rect(c.x - 56, c.y - 18, 7, 7, S.accent, { cornerRadius: 4, name: 'Radio dot' }), txt(c.x - 36, c.y - 22, 90, 'Monthly', 11, { color: S.ink, name: 'Radio label 1' })]),
    ...clean([rect(c.x - 60, c.y + 4, 15, 15, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: 8, name: 'Radio off' }), txt(c.x - 36, c.y + 4, 90, 'Yearly', 11, { color: S.mut, name: 'Radio label 2' })]),
  ],
  slider: (S, c, m) => { const w = W(200, m); return clean([
    line(c.x - w / 2, c.y, w, S.border, 4, { name: 'Slider track' }),
    line(c.x - w / 2, c.y, w * 0.62, S.accent, 4, { name: 'Slider fill' }),
    rect(c.x - w / 2 + w * 0.62 - 8, c.y - 8, 16, 16, S.accentInk, { stroke: S.accent, strokeWidth: 2, cornerRadius: 8, name: 'Slider knob' }),
    txt(c.x + w / 2 + 10, c.y - 7, 40, '62', 10, { color: S.mut, font: S.mono, name: 'Slider value' }),
  ]); },
  progress: (S, c, m) => { const w = W(220, m); return clean([
    txt(c.x - w / 2, c.y - 26, w, 'Uploading assets', 11, { color: S.ink, name: 'Progress label' }),
    rect(c.x - w / 2, c.y - 6, w, 8, S.surface2, { cornerRadius: 4, name: 'Progress track' }),
    rect(c.x - w / 2, c.y - 6, w * 0.72, 8, S.accent, { cornerRadius: 4, name: 'Progress fill' }),
    txt(c.x + w / 2 - 30, c.y - 26, 30, '72%', 10, { color: S.mut, font: S.mono, name: 'Progress value' }),
  ]); },
  skeleton: (S, c, m) => { const w = W(220, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 30, 36, 36, S.surface2, { cornerRadius: S.radius + 4, name: 'Skeleton avatar' }),
    rect(ox + 48, c.y - 30, w - 48, 12, S.surface2, { cornerRadius: 4, name: 'Skeleton line 1' }),
    rect(ox + 48, c.y - 12, w - 88, 10, S.surface2, { cornerRadius: 4, name: 'Skeleton line 2' }),
    rect(ox, c.y + 16, w, 10, S.surface2, { cornerRadius: 4, name: 'Skeleton line 3' }),
  ]); },
  separator: (S, c, m) => line(c.x - W(160, m) / 2, c.y, W(160, m), S.border, S.sw),
  'segmented-control': (S, c, m) => { const w = W(228, m); const ox = c.x - w / 2; const seg = Math.round(w / 3); return clean([
    rect(ox, c.y - 16, w, 32, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Segmented track' }),
    rect(ox + 2, c.y - 14, seg - 2, 28, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Active segment' }),
    txt(ox + seg / 2 - 18, c.y - 6, 40, 'Day', 10, { color: S.ink, name: 'Segment 1' }),
    txt(ox + seg + seg / 2 - 20, c.y - 6, 44, 'Week', 10, { color: S.mut, name: 'Segment 2' }),
    txt(ox + 2 * seg + seg / 2 - 22, c.y - 6, 48, 'Month', 10, { color: S.mut, name: 'Segment 3' }),
  ]); },
  tabs: (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; const seg = Math.round(w / 3); return [
    ...navLinks(S, ox + 4, c.y - 8, ['Overview', 'Activity', 'Billing'], 24),
    line(ox, c.y + 14, w, S.border, 1.2),
    line(ox + 4, c.y + 14, Math.round('Overview'.length * 8.4), S.accent, 2.4),
  ]; },
  pagination: (S, c, m) => { const w = W(220, m); const ox = c.x - w / 2; const out: SceneNode[] = []; const nums = ['1', '2', '3', '…', '9'];
    out.push(...btn(S, ox, c.y - 15, 52, 30, 'Prev', 'ghost'));
    nums.forEach((n, i) => out.push(txt(ox + 66 + i * 22, c.y - 7, 20, n, 11, { color: i === 0 ? S.accent : S.mut, font: S.mono, name: 'Page ' + n })));
    out.push(...btn(S, ox + w - 52, c.y - 15, 52, 30, 'Next', 'ghost'));
    return out; },
  breadcrumb: (S, c, m) => [...navLinks(S, c.x - 110, c.y - 8, ['Home', 'Library', 'Assets'], 18), ...clean([icn(c.x - 34, c.y - 7, 12, 'chevron-right', S.mut), icn(c.x + 8, c.y - 7, 12, 'chevron-right', S.mut)])],
  tooltip: (S, c, m) => { const w = W(150, m); return clean([
    rect(c.x - w / 2, c.y - 22, w, 28, S.ink, { cornerRadius: Math.min(6, S.radius), name: 'Tooltip body' }),
    txt(c.x - w / 2 + 12, c.y - 16, w - 20, 'Copies to clipboard', 10, { color: S.surface, name: 'Tooltip text' }),
    rect(c.x - 6, c.y + 4, 12, 12, S.ink, { cornerRadius: 2, name: 'Tooltip caret', opacity: 1 }),
  ]); },
  popover: (S, c, m) => { const w = W(210, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 52, w, 104, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Popover panel' }),
    txt(ox + 12, c.y - 42, w - 24, 'Share board', 12, { color: S.ink, weight: 600, name: 'Popover title' }),
    icn(ox + 12, c.y - 18, 14, 'link', S.mut), txt(ox + 34, c.y - 17, w - 46, 'Copy link', 11, { color: S.mut, name: 'Popover row 1' }),
    icn(ox + 12, c.y + 8, 14, 'send', S.mut), txt(ox + 34, c.y + 9, w - 46, 'Send invite', 11, { color: S.mut, name: 'Popover row 2' }),
  ]); },
  menu: (S, c, m) => { const w = W(190, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 60, w, 120, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Menu panel' }),
    ...menuRow(S, ox + 6, c.y - 54, w - 12, 'copy', 'Duplicate', true),
    ...menuRow(S, ox + 6, c.y - 22, w - 12, 'layers', 'Move to board'),
    ...menuRow(S, ox + 6, c.y + 10, w - 12, 'x', 'Delete'),
  ]); },
  dialog: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 76, w, 152, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Dialog panel' }),
    txt(ox + 16, c.y - 62, w - 32, 'Delete artboard?', 15, { color: S.ink, weight: 700, font: S.head, name: 'Dialog title' }),
    txt(ox + 16, c.y - 38, w - 32, 'The artboard and everything on it will be removed. This cannot be undone.', 10, { color: S.mut, name: 'Dialog body' }),
    ...btn(S, ox + 16, c.y + 40, Math.round((w - 40) / 2), 32, 'Cancel', 'ghost'),
    ...btn(S, ox + w - 16 - Math.round((w - 40) / 2), c.y + 40, Math.round((w - 40) / 2), 32, 'Delete', 'solid'),
  ]; },
  drawer: (S, c, m) => { const w = W(230, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 100, w, 200, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Drawer panel' }),
    txt(ox + 14, c.y - 88, w - 28, 'Layers', 12, { color: S.ink, weight: 600, font: S.head, caps: S.caps, name: 'Drawer title' }),
    ...menuRow(S, ox + 6, c.y - 62, w - 12, 'square', 'Hero frame', true),
    ...menuRow(S, ox + 6, c.y - 30, w - 12, 'terminal', 'Nav bar'),
    ...menuRow(S, ox + 6, c.y + 2, w - 12, 'image', 'Poster visual'),
    ...menuRow(S, ox + 6, c.y + 34, w - 12, 'zap', 'CTA group'),
  ]); },
  toast: (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 22, w, 44, S.surface, { stroke: S.accent, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Toast body' }),
    icn(ox + 12, c.y - 8, 16, 'check', S.accent),
    txt(ox + 36, c.y - 7, w - 66, 'Board saved to cloud', 11, { color: S.ink, name: 'Toast text' }),
    icn(ox + w - 26, c.y - 7, 14, 'x', S.mut),
  ]); },
  alert: (S, c, m) => { const w = W(250, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 32, w, 64, S.surface2, { stroke: S.accent, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Alert body' }),
    icn(ox + 12, c.y - 12, 18, 'bell', S.accent),
    txt(ox + 40, c.y - 22, w - 52, 'Storage almost full', 12, { color: S.ink, weight: 600, name: 'Alert title' }),
    txt(ox + 40, c.y - 2, w - 52, 'Upgrade to keep version history past 30 days.', 10, { color: S.mut, name: 'Alert body' }),
  ]); },
  accordion: (S, c, m) => { const w = W(250, m); const ox = c.x - w / 2; return [...faqRow(S, ox, c.y - 52, w, 'Can I use my own fonts?', true), ...faqRow(S, ox, c.y + 16, w, 'Do boards sync between devices?', false)]; },
  table: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const cols = [0.4, 0.3, 0.3]; const heads = ['Asset', 'Owner', 'Status']; const rows: string[][] = [['hero-bg.png', 'Alfredo', 'Live'], ['icon-set.svg', 'Alfredo', 'Review'], ['poster.pdf', 'Freebuff', 'Queued']];
    const out: SceneNode[] = [rect(ox, c.y - 62, w, 124, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Table frame' })];
    let cx = ox + 12; heads.forEach((h, i) => { out.push(txt(cx, c.y - 52, cols[i] * w, h, 10, { color: S.mut, font: S.mono, caps: true, name: 'Table head ' + h })); cx += cols[i] * w - 8; });
    line(ox + 1, c.y - 34, w - 2, S.border, 1);
    rows.forEach((r, ri) => { let rx = ox + 12; r.forEach((cellv, ci) => { out.push(txt(rx, c.y - 18 + ri * 28, cols[ci] * w, cellv, 10, { color: ci === 0 ? S.ink : S.mut, name: 'Cell ' + ri + ci })); rx += cols[ci] * w - 8; }); if (ri < 2) line(ox + 1, c.y + 2 + ri * 28, w - 2, S.border, 1); });
    return out; },
  card: (S, c, m) => { const w = W(220, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 62, w, 124, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Card surface' }),
    txt(ox + 14, c.y - 50, w - 28, 'PRODUCT // 01', 9, { color: S.mut, font: S.mono, caps: true, name: 'Card eyebrow' }),
    txt(ox + 14, c.y - 32, w - 28, 'Studio kit, vol. 2', 14, { color: S.ink, weight: 700, font: S.head, name: 'Card title' }),
    txt(ox + 14, c.y - 10, w - 28, 'Thirty-two editable blocks for launch pages and product UI.', 10, { color: S.mut, name: 'Card body' }),
    txt(ox + 14, c.y + 34, w - 28, 'OPEN →', 10, { color: S.accent, font: S.mono, caps: true, name: 'Card action' }),
  ]; },
  'code-block': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 56, w, 112, S.dark ? S.surface2 : '#17171C', { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Code panel' }),
    icn(ox + 12, c.y - 46, 10, 'terminal', S.accent),
    txt(ox + 30, c.y - 48, w - 42, 'ink-studio / deploy', 9, { color: S.mut, font: S.mono, name: 'Code title' }),
    txt(ox + 12, c.y - 28, w - 24, 'const board = await', 10, { color: S.accent2, font: S.mono, name: 'Code line 1' }),
    txt(ox + 24, c.y - 10, w - 36, 'cloud.load("default")', 10, { color: S.ink, font: S.mono, name: 'Code line 2' }),
    txt(ox + 12, c.y + 8, w - 24, 'render(board, { theme })', 10, { color: S.accent, font: S.mono, name: 'Code line 3' }),
  ]; },
  'empty-state': (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 74, w, 148, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Empty state frame' }),
    rect(c.x - 24, c.y - 58, 48, 48, S.surface2, { cornerRadius: 24, name: 'Empty circle' }),
    icn(c.x - 11, c.y - 45, 22, 'package', S.mut),
    txt(ox, c.y - 2, w, 'Nothing here yet', 13, { color: S.ink, weight: 600, font: S.head, name: 'Empty title' }),
    txt(ox, c.y + 20, w, 'Drop your first asset to get started.', 10, { color: S.mut, name: 'Empty body' }),
    ...btn(S, c.x - 60, c.y + 44, 120, 30, 'Add asset', 'solid'),
  ]); },
};

/* sections */

const hero = (S: KitStyle, c: C, m: number, mode: 'center' | 'split' | 'proof' | 'stage' | 'statement'): SceneNode[] => {
  const w = W(mode === 'split' ? 340 : 300, m);
  const ox = c.x - w / 2, oy = c.y - (mode === 'statement' ? 70 : 110);
  const fh = mode === 'statement' ? 190 : 260;
  const fr: SceneNode = frame(S, ox - 16, oy - 34, w + 32, fh + 20, S.surface, { name: 'Hero section' });
  if (mode === 'statement') return [fr,
    txt(ox, oy, w, 'DESIGN IS THE DELIVERY', 34, { color: S.ink, weight: 700, font: S.head, caps: true, name: 'Statement headline' }),
    txt(ox, oy + 96, w, 'Blocks, not templates. Type, color and icons stay yours.', 11, { color: S.mut, font: S.body, name: 'Statement body' }),
    ...btn(S, ox, oy + 124, 130, 34, 'Start free', 'solid'),
  ];
  if (mode === 'split') {
    const col = Math.round((w - 16) / 2);
    return [fr,
      ...headBlock(S, ox, oy + 6, col, 'NEW // VOL 02', 'Ship pages that feel printed', 'Real blocks, real type, real color.', 20),
      ...btn(S, ox, oy + 108, col, 34, 'Get started', 'solid'),
      ...bigVisual(S, ox + col + 16, oy + 6, col, 136),
    ];
  }
  if (mode === 'stage') return [fr,
    ...headBlock(S, ox, oy, w, 'INK STUDIO', 'Built on the grid you already trust', undefined, 22),
    rect(ox, oy + 92, w, 88, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Hero stage' }),
    icn(ox + w / 2 - 12, oy + 122, 24, 'layers', S.mut),
    ...btn(S, ox + w / 2 - 65, oy + 196, 130, 34, 'Open the studio', 'solid'),
  ];
  if (mode === 'proof') return [fr,
    ...headBlock(S, ox, oy, w, 'TRUSTED BY 4,000 STUDIOS', 'Pages that stay editable', 'Every block drops as real nodes you own.', 22),
    ...btn(S, ox, oy + 128, 120, 32, 'Get started', 'solid'), ...btn(S, ox + 130, oy + 128, 100, 32, 'See kits', 'ghost'),
    line(ox, oy + 184, w, S.border, 1),
    ...navLinks(S, ox, oy + 198, ['POLY', 'KERN', 'RISO CO', 'NORTHFOLD', 'ATELIER 9'], 20),
  ];
  return [fr,
    ...headBlock(S, ox, oy, w, 'DESIGN SYSTEMS, SHIPPED', 'Editable blocks for launch day', 'Drop a kit, swap the type, keep the grid.', 24),
    ...btn(S, ox, oy + 128, 130, 34, 'Get started', 'solid'), ...btn(S, ox + 140, oy + 128, 90, 34, 'Docs', 'ghost'),
  ];
};

const featureCard = (S: KitStyle, x: number, y: number, w: number, h: number, iconId: string, title: string, body: string): SceneNode[] => [
  rect(x, y, w, h, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Feature card' }),
  icn(x + 14, y + 14, 18, iconId, S.accent),
  txt(x + 14, y + 42, w - 28, title, 12, { color: S.ink, weight: 600, font: S.head, caps: S.caps, name: 'Feature title' }),
  txt(x + 14, y + 64, w - 28, body, 10, { color: S.mut, name: 'Feature body' }),
];

Object.assign(SLUGS, {
  hero: (S, c, m) => hero(S, c, m, 'center'),
  'hero-split': (S, c, m) => hero(S, c, m, 'split'),
  'hero-proof': (S, c, m) => hero(S, c, m, 'proof'),
  'hero-stage': (S, c, m) => hero(S, c, m, 'stage'),
  'hero-statement': (S, c, m) => hero(S, c, m, 'statement'),
  features: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const cw = Math.round((w - 20) / 3);
    return [...headBlock(S, ox, c.y - 96, w, 'WHY INK', 'Everything stays yours', undefined, 18),
      ...featureCard(S, ox, c.y - 28, cw, 96, 'zap', 'Fast', 'Drop-in blocks with real type and color.'),
      ...featureCard(S, ox + cw + 10, c.y - 28, cw, 96, 'layers', 'Yours', 'Nodes are plain vectors, no lock-in.'),
      ...featureCard(S, ox + 2 * (cw + 10), c.y - 28, cw, 96, 'globe', 'Synced', 'Boards save and reload anywhere.')]; },
  'features-split': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 2);
    return [...featureCard(S, ox, c.y - 66, col, 130, 'terminal', 'Type-first', 'Kern, weight and case on every block.'), ...bigVisual(S, ox + col + 16, c.y - 66, col, 130), ...bigVisual(S, ox, c.y + 78, col, 90), ...featureCard(S, ox + col + 16, c.y + 78, col, 90, 'database', 'Local-first', 'Boards save before the cloud answers.')]; },
  'features-spotlight': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; return [
    ...featureCard(S, ox, c.y - 84, w, 128, 'star', 'Block engine', 'One library, every block a real editable composition: swap icons, retype headlines, repaint surfaces.'),
    ...featureCard(S, ox, c.y + 56, Math.round((w - 10) / 2), 84, 'shield', 'Yours', 'Plain nodes.'),
    ...featureCard(S, ox + Math.round((w - 10) / 2) + 10, c.y + 56, Math.round((w - 10) / 2), 84, 'trending-up', 'Fast', 'Drops in a tap.')]; },
  bento: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 10) / 2);
    return [
      rect(ox, c.y - 80, w, 96, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Bento tile wide' }),
      txt(ox + 14, c.y - 68, w - 28, 'THE WHOLE GRID, LIVE', 10, { color: S.mut, font: S.mono, caps: true, name: 'Bento wide label' }),
      txt(ox + 14, c.y - 48, w - 28, '47 blocks · 4 flavors', 18, { color: S.ink, weight: 700, font: S.head, name: 'Bento wide value' }),
      ...featureCard(S, ox, c.y + 28, col, 92, 'settings', 'Presets', 'iPhone, Flip 7, desktop, print.'),
      ...featureCard(S, ox + col + 10, c.y + 28, col, 92, 'clock', 'History', 'Every save versions.')]; },
  'bento-feature': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 70, w, 140, S.surface, { stroke: S.accent, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Bento feature tile' }),
    icn(ox + 14, c.y - 56, 20, 'layers', S.accent),
    txt(ox + 14, c.y - 28, w - 28, 'Blocks that land as real nodes', 15, { color: S.ink, weight: 700, font: S.head, name: 'Bento feature title' }),
    txt(ox + 14, c.y - 4, w - 28, 'Pick any kit item, drop it on the artboard, then edit type, color and icons like anything else on the page.', 10, { color: S.mut, name: 'Bento feature body' }),
    txt(ox + 14, c.y + 48, w - 28, 'TRY IT →', 10, { color: S.accent, font: S.mono, caps: true, name: 'Bento feature action' })]; },
  stats: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; const col = Math.round(w / 3);
    return [...statCol(S, ox, c.y - 26, col, '47', 'Blocks'), ...statCol(S, ox + col, c.y - 26, col, '4', 'Kit flavors'), ...statCol(S, ox + 2 * col, c.y - 26, col, '12ms', 'Drop time')]; },
  'stats-ledger': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; const rows = [['Boards shipped', '1,204'], ['Blocks in library', '47'], ['Uptime, 90d', '99.98%']];
    const out: SceneNode[] = [rect(ox, c.y - 62, w, 124, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Ledger frame' })];
    rows.forEach((r, i) => { out.push(txt(ox + 14, c.y - 46 + i * 36, w * 0.55, r[0], 11, { color: S.mut, font: S.mono, name: 'Ledger row ' + i })); out.push(txt(ox + w - 84, c.y - 48 + i * 36, 70, r[1], 16, { color: S.ink, weight: 700, font: S.head, name: 'Ledger value ' + i })); if (i < 2) out.push(line(ox + 12, c.y - 22 + i * 36, w - 24, S.border, 1)); });
    return out; },
  pricing: (S, c, m) => { const w = W(320, m); const ox = c.x - w / 2; const cw = Math.round((w - 20) / 3);
    return [...priceCol(S, ox, c.y - 78, cw, 156, 'SOLO', '$0', ['47 blocks', 'Local saves'], false), ...priceCol(S, ox + cw + 10, c.y - 78, cw, 156, 'STUDIO', '$9', ['Cloud sync', 'Version history'], true), ...priceCol(S, ox + 2 * (cw + 10), c.y - 78, cw, 156, 'TEAM', '$29', ['Shared boards', 'Roles'], false)]; },
  'pricing-focus': (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return [...priceCol(S, ox, c.y - 78, w, 156, 'STUDIO', '$9/mo', ['All 47 blocks', 'Cloud sync', 'Version history', 'Icon library'], true)]; },
  'pricing-ladder': (S, c, m) => { const w = W(270, m); const ox = c.x - w / 2; const tiers = [['SOLO', '$0', 60, false], ['STUDIO', '$9', 80, true], ['TEAM', '$29', 100, false]];
    const out: SceneNode[] = [];
    tiers.forEach((t, i) => { const x = ox + i * (Math.round((w - 40) / 2)); const top = c.y + 40 - (t[2] as number);
      out.push(rect(x, top, Math.round((w - 40) / 2), t[2] as number, i === 1 ? S.surface2 : S.surface, { stroke: i === 1 ? S.accent : S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Ladder col ' + i }));
      out.push(txt(x + 10, top + 10, 90, t[0] as string, 10, { color: S.mut, font: S.mono, caps: true, name: 'Ladder tier ' + i }));
      out.push(txt(x + 10, top + 26, 90, t[1] as string, 16, { color: S.ink, weight: 700, font: S.head, name: 'Ladder price ' + i })); });
    return out; },
  testimonials: (S, c, m) => { const w = W(310, m); const ox = c.x - w / 2; const cw = Math.round((w - 20) / 3);
    return [...quoteCard(S, ox, c.y - 62, cw, 124, 'Dropped the whole kit in an afternoon. Everything stayed editable.', 'POLY STUDIO'), ...quoteCard(S, ox + cw + 10, c.y - 62, cw, 124, 'The icon swap alone paid for the month.', 'KERN & CO'), ...quoteCard(S, ox + 2 * (cw + 10), c.y - 62, cw, 124, 'Boards survive my commute. Local-first, finally.', 'RISO CO')]; },
  'testimonials-lead': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 76, w, 152, S.surface, { stroke: S.accent, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Lead quote frame' }),
    txt(ox + 16, c.y - 60, w - 32, '"It is the first editor where the kit never felt like stickers. Every block became mine."', 15, { color: S.ink, weight: 600, font: S.head, name: 'Lead quote' }),
    icn(ox + 16, c.y + 44, 18, 'circle', S.accent),
    txt(ox + 42, c.y + 46, w - 60, 'Mara · Poly Studio', 11, { color: S.mut, font: S.mono, name: 'Lead quote source' })]; },
  'testimonials-ledger': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; const rows = [['"Everything stays editable."', 'MARA · POLY STUDIO'], ['"Dropped in like real parts."', 'DEV · KERN & CO'], ['"Local-first, no ceremony."', 'SIA · RISO CO']];
    const out: SceneNode[] = [];
    rows.forEach((r, i) => { out.push(txt(ox, c.y - 60 + i * 42, w, r[0], 12, { color: S.ink, weight: 600, font: S.head, name: 'Ledger quote ' + i })); out.push(txt(ox, c.y - 44 + i * 42, w, r[1], 9, { color: S.mut, font: S.mono, name: 'Ledger source ' + i })); if (i < 2) out.push(line(ox, c.y - 28 + i * 42, w, S.border, 1)); });
    return out; },
  faq: (S, c, m) => { const w = W(270, m); const ox = c.x - w / 2; return [...faqRow(S, ox, c.y - 88, w, 'What ships in a kit?', true), ...faqRow(S, ox, c.y - 20, w, 'Do I own the nodes?', false), ...faqRow(S, ox, c.y + 24, w, 'Does it work offline?', false)]; },
  'faq-open': (S, c, m) => { const w = W(270, m); const ox = c.x - w / 2; return [...faqRow(S, ox, c.y - 92, w, 'Do I own the nodes?', true), ...faqRow(S, ox, c.y - 16, w, 'Can I change icons?', false), ...faqRow(S, ox, c.y + 28, w, 'Is there a free tier?', false)]; },
  footer: (S, c, m) => { const w = W(320, m); const ox = c.x - w / 2; const colW = Math.round(w / 4);
    return [rect(ox, c.y - 66, w, 132, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Footer frame' }),
      ...footerCol(S, ox + 16, c.y - 52, 'PRODUCT', ['Kits', 'Blocks', 'Presets']),
      ...footerCol(S, ox + colW + 12, c.y - 52, 'STUDIO', ['Boards', 'Sync', 'History']),
      ...footerCol(S, ox + 2 * colW + 8, c.y - 52, 'COMPANY', ['About', 'Contact']),
      ...footerCol(S, ox + 3 * colW + 4, c.y - 52, 'LEGAL', ['Terms', 'Privacy']),
      line(ox + 12, c.y + 34, w - 24, S.border, 1),
      txt(ox + 16, c.y + 44, w - 120, '© 2026 Ink Studio', 9, { color: S.mut, font: S.mono, name: 'Footer copyright' }),
      icn(ox + w - 58, c.y + 42, 14, 'globe', S.mut), icn(ox + w - 36, c.y + 42, 14, 'mail', S.mut)]; },
  'footer-statement': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; return [
    txt(ox, c.y - 52, w, 'MAKE IT YOURS.', 30, { color: S.ink, weight: 700, font: S.head, caps: true, name: 'Footer statement' }),
    line(ox, c.y + 10, w, S.border, 1),
    ...navLinks(S, ox, c.y + 24, ['Kits', 'Docs', 'Changelog', 'Contact'], 20),
    txt(ox, c.y + 46, w, '© 2026 Ink Studio', 9, { color: S.mut, font: S.mono, name: 'Footer fine print' })]; },
  auth: (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 108, w, 216, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Auth card' }),
    txt(ox + 16, c.y - 92, w - 32, 'Welcome back', 16, { color: S.ink, weight: 700, font: S.head, name: 'Auth title' }),
    txt(ox + 16, c.y - 70, w - 32, 'Sign in to your boards.', 10, { color: S.mut, name: 'Auth subtitle' }),
    ...field(S, ox + 16, c.y - 48, w - 32, 32, 'you@studio.com', 'mail'),
    ...field(S, ox + 16, c.y - 8, w - 32, 32, 'Password', 'lock'),
    ...btn(S, ox + 16, c.y + 34, w - 32, 32, 'Sign in', 'solid'),
    txt(ox + 16, c.y + 78, w - 32, 'No account? Start free', 10, { color: S.accent, name: 'Auth switch' })]; },
  'auth-split': (S, c, m) => { const w = W(320, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 2);
    return [rect(ox, c.y - 108, col, 216, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Auth visual panel' }),
      icn(ox + col / 2 - 12, c.y - 24, 24, 'layers', S.mut),
      txt(ox + 14, c.y + 60, col - 28, 'BOARDS, ANY DEVICE', 9, { color: S.mut, font: S.mono, caps: true, name: 'Auth visual label' }),
      rect(ox + col + 16, c.y - 108, col, 216, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Auth form panel' }),
      txt(ox + col + 30, c.y - 90, col - 28, 'Create account', 14, { color: S.ink, weight: 700, font: S.head, name: 'Auth split title' }),
      ...field(S, ox + col + 30, c.y - 64, col - 44, 30, 'you@studio.com', 'mail'),
      ...field(S, ox + col + 30, c.y - 26, col - 44, 30, 'Password', 'lock'),
      ...btn(S, ox + col + 30, c.y + 12, col - 44, 30, 'Start free', 'solid'),
      txt(ox + col + 30, c.y + 54, col - 44, 'By continuing you agree to the terms.', 9, { color: S.mut, name: 'Auth split legal' })]; },
  contact: (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; return [
    ...headBlock(S, ox, c.y - 84, w, 'CONTACT', 'Tell us what to build', undefined, 18),
    ...field(S, ox, c.y - 6, w, 30, 'Name'),
    ...field(S, ox, c.y + 32, w, 30, 'Email', 'mail'),
    ...field(S, ox, c.y + 70, w, 56, 'What are you shipping?'),
    ...btn(S, ox, c.y + 134, 120, 30, 'Send', 'solid')]; },
  'contact-channels': (S, c, m) => { const w = W(250, m); const ox = c.x - w / 2; const rows: [string, string, string][] = [['mail', 'hello@inkstudio.app', 'For everything'], ['globe', 'inkstudio.app/docs', 'Guides and kits'], ['clock', 'Mon–Fri, 9–6 ET', 'We reply in a day']];
    const out: SceneNode[] = [...headBlock(S, ox, c.y - 88, w, 'REACH US', 'Three ways in', undefined, 16)];
    rows.forEach((r, i) => { out.push(...clean([icn(ox, c.y - 8 + i * 44, 16, r[0], S.accent), txt(ox + 26, c.y - 10 + i * 44, w - 26, r[1], 11, { color: S.ink, name: 'Channel ' + i }), txt(ox + 26, c.y + 4 + i * 44, w - 26, r[2], 9, { color: S.mut, font: S.mono, name: 'Channel note ' + i })])); });
    return out; },
  waitlist: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    ...headBlock(S, ox, c.y - 64, w, 'EARLY ACCESS', 'Get the next kit first', undefined, 20),
    ...field(S, ox, c.y + 6, w - 100, 32, 'you@studio.com', 'mail'),
    ...btn(S, ox + w - 92, c.y + 6, 92, 32, 'Join', 'solid'),
    txt(ox, c.y + 52, w, 'No spam. One email per kit.', 9, { color: S.mut, font: S.mono, name: 'Waitlist note' })]; },
  'waitlist-proof': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    ...headBlock(S, ox, c.y - 74, w, 'EARLY ACCESS', 'Get the next kit first', undefined, 20),
    ...field(S, ox, c.y - 4, w - 100, 32, 'you@studio.com', 'mail'),
    ...btn(S, ox + w - 92, c.y - 4, 92, 32, 'Join', 'solid'),
    ...[0, 1, 2, 3].map((i) => rect(ox + i * 20, c.y + 48, 22, 22, S.surface2, { stroke: S.border, strokeWidth: 1, cornerRadius: 11, name: 'Proof avatar ' + i })),
    txt(ox + 96, c.y + 52, w - 96, '+2,300 on the list', 10, { color: S.mut, font: S.mono, name: 'Proof count' })]; },
  'blog-index': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; const posts = [['Shipping the block engine', 'Dec 4'], ['Icon catalogs from scratch', 'Nov 28'], ['Local-first boards', 'Nov 21']];
    const out: SceneNode[] = [...headBlock(S, ox, c.y - 96, w, 'JOURNAL', 'Notes from the bench', undefined, 18)];
    posts.forEach((p, i) => { out.push(txt(ox, c.y - 20 + i * 40, w - 60, p[0], 12, { color: S.ink, weight: 600, name: 'Post title ' + i })); out.push(txt(ox + w - 56, c.y - 19 + i * 40, 56, p[1], 9, { color: S.mut, font: S.mono, name: 'Post date ' + i })); if (i < 2) out.push(line(ox, c.y + 2 + i * 40, w, S.border, 1)); });
    return out; },
  'blog-index-feature': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; return [
    ...bigVisual(S, ox, c.y - 92, w, 84),
    txt(ox, c.y + 4, w, 'FEATURED // ENGINEERING', 9, { color: S.accent, font: S.mono, caps: true, name: 'Feature tag' }),
    txt(ox, c.y + 20, w, 'The block engine, explained', 15, { color: S.ink, weight: 700, font: S.head, name: 'Featured title' }),
    line(ox, c.y + 54, w, S.border, 1),
    ...[0, 1].map((i) => txt(ox, c.y + 64 + i * 22, w, i === 0 ? 'Icon catalogs from scratch' : 'Local-first boards', 11, { color: S.mut, name: 'List post ' + i }))]; },
  'product-grid': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const tw = Math.round((w - 20) / 3);
    return [0, 1, 2].map((i) => [rect(ox + i * (tw + 10), c.y - 56, tw, 84, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Product tile ' + i }), icn(ox + i * (tw + 10) + tw / 2 - 10, c.y - 30, 20, ['package', 'image', 'layers'][i], S.mut), txt(ox + i * (tw + 10), c.y + 36, tw, ['Kit 01', 'Textures', 'Icons'][i], 10, { color: S.ink, name: 'Product name ' + i }), txt(ox + i * (tw + 10), c.y + 52, tw, ['$9', '$5', 'Free'][i], 10, { color: S.accent, font: S.mono, name: 'Product price ' + i })]).flat(); },
  'product-grid-list': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; const items = [['Kit 01 · Industrial', '$9'], ['Texture pack · Riso', '$5'], ['Icon library · Mono', 'Free']];
    const out: SceneNode[] = [];
    items.forEach((it, i) => { out.push(rect(ox, c.y - 62 + i * 46, w, 40, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'List item ' + i })); out.push(icn(ox + 10, c.y - 52 + i * 46, 18, ['package', 'image', 'layers'][i], S.mut)); out.push(txt(ox + 38, c.y - 49 + i * 46, w - 90, it[0], 11, { color: S.ink, name: 'List name ' + i })); out.push(txt(ox + w - 46, c.y - 49 + i * 46, 40, it[1], 10, { color: S.accent, font: S.mono, name: 'List price ' + i })); });
    return out; },
  showcase: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const tw = Math.round((w - 20) / 3);
    return [...headBlock(S, ox, c.y - 96, w, 'SHOWCASE', 'The kit, on the wall', undefined, 18), ...[0, 1, 2].map((i) => rect(ox + i * (tw + 10), c.y - 30, tw, 92, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Showcase tile ' + i })), txt(ox, c.y + 74, w, '01 / HERO · 02 / PRICING · 03 / FOOTER', 9, { color: S.mut, font: S.mono, name: 'Showcase caption' })]; },
  'showcase-feature': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 2);
    return [...bigVisual(S, ox, c.y - 80, w, 110), txt(ox, c.y + 42, w, 'HERO STAGE, INDUSTRIAL', 10, { color: S.accent, font: S.mono, caps: true, name: 'Showcase feature tag' }), txt(ox, c.y + 58, w, 'One block, four flavors. Type and color follow the kit.', 11, { color: S.mut, name: 'Showcase feature body' }), ...btn(S, ox, c.y + 92, 110, 30, 'Open block', 'ghost')]; },
  process: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round(w / 3);
    const steps = [['01', 'Pick a kit'], ['02', 'Drop blocks'], ['03', 'Make it yours']];
    return steps.map((st, i) => [txt(ox + i * col, c.y - 20, col, st[0], 22, { color: S.accent, weight: 700, font: S.head, name: 'Step number ' + i }), txt(ox + i * col, c.y + 10, col, st[1], 11, { color: S.ink, weight: 600, name: 'Step title ' + i })]).flat(); },
  'process-track': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round(w / 3);
    const out: SceneNode[] = [line(ox + 10, c.y, w - 20, S.border, 2)];
    [0, 1, 2].forEach((i) => { out.push(rect(ox + i * col + 2, c.y - 7, 14, 14, i === 0 ? S.accent : S.surface, { stroke: i === 0 ? 'transparent' : S.accent, strokeWidth: 2, cornerRadius: 7, name: 'Track node ' + i })); out.push(txt(ox + i * col, c.y + 18, col - 8, ['Choose', 'Drop', 'Edit'][i], 11, { color: S.ink, name: 'Track label ' + i })); });
    return out; },
  comparison: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 2);
    const feats = [['Blocks', true, true], ['Icon swap', true, false], ['Local-first', true, false]];
    const out: SceneNode[] = [rect(ox, c.y - 78, col, 156, S.surface2, { stroke: S.accent, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Compare col 1' }), rect(ox + col + 16, c.y - 78, col, 156, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Compare col 2' }),
      txt(ox + 14, c.y - 64, col - 28, 'INK STUDIO', 11, { color: S.ink, weight: 700, font: S.mono, caps: true, name: 'Compare title 1' }), txt(ox + col + 30, c.y - 64, col - 28, 'TEMPLATE SITE', 11, { color: S.mut, font: S.mono, caps: true, name: 'Compare title 2' })];
    feats.forEach((f, i) => { out.push(txt(ox + 14, c.y - 34 + i * 30, col - 40, f[0] as string, 10, { color: S.mut, name: 'Compare row ' + i + 'a' })); out.push(...clean([icn(ox + col - 22, c.y - 35 + i * 30, 12, f[1] ? 'check' : 'x', f[1] ? S.accent : S.mut)])); out.push(txt(ox + col + 30, c.y - 34 + i * 30, col - 60, f[0] as string, 10, { color: S.mut, name: 'Compare row ' + i + 'b' })); out.push(...clean([icn(ox + 2 * col - 8, c.y - 35 + i * 30, 12, f[2] ? 'check' : 'x', f[2] ? S.accent : S.mut)])); });
    return out; },
  'comparison-split': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 2);
    return [rect(ox, c.y - 74, col, 148, S.surface2, { stroke: S.accent, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Split compare before' }),
      txt(ox + 14, c.y - 60, col - 28, 'BEFORE', 10, { color: S.mut, font: S.mono, caps: true, name: 'Before label' }),
      txt(ox + 14, c.y - 40, col - 28, 'Mockup cards, fake previews, locked parts.', 10, { color: S.mut, name: 'Before body' }),
      rect(ox + col + 16, c.y - 74, col, 148, S.surface, { stroke: S.accent2, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Split compare after' }),
      txt(ox + col + 30, c.y - 60, col - 28, 'AFTER', 10, { color: S.accent, font: S.mono, caps: true, name: 'After label' }),
      txt(ox + col + 30, c.y - 40, col - 28, 'Real nodes on the page. Type, color, icons all yours.', 10, { color: S.ink, name: 'After body' })]; },
  about: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 2);
    return [...headBlock(S, ox, c.y - 88, col, 'ABOUT', 'Built for the bench', 'Ink Studio started as a pocket board for print-style layouts.', 16), ...bigVisual(S, ox + col + 16, c.y - 88, col, 120), txt(ox, c.y + 62, w, 'Independent. Local-first. No dark patterns.', 10, { color: S.mut, font: S.mono, name: 'About footnote' })]; },
  'about-pull': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    line(ox, c.y - 60, 3, 120, S.accent, 3, { name: 'Pull rule' }),
    txt(ox + 18, c.y - 58, w - 18, '"A kit should land as parts, not pictures."', 18, { color: S.ink, weight: 600, font: S.head, name: 'Pull quote' }),
    txt(ox + 18, c.y + 6, w - 18, 'INK STUDIO · DESIGN NOTES, DEC 2026', 9, { color: S.mut, font: S.mono, caps: true, name: 'Pull source' })]; },
  bio: (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return clean([
    rect(ox, c.y - 40, 56, 56, S.surface2, { stroke: S.border, strokeWidth: S.sw, cornerRadius: 28, name: 'Bio avatar' }),
    icn(ox + 18, c.y - 22, 20, 'user', S.mut),
    txt(ox + 70, c.y - 34, w - 70, 'Alfredo', 14, { color: S.ink, weight: 700, font: S.head, name: 'Bio name' }),
    txt(ox + 70, c.y - 14, w - 70, 'Illustrator · CAD bent · builds editors that behave like print.', 10, { color: S.mut, name: 'Bio body' })]); },
  'bio-card': (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 66, w, 132, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Bio card' }),
    rect(ox + 14, c.y - 52, 44, 44, S.surface2, { cornerRadius: 22, name: 'Bio card avatar' }),
    icn(ox + 26, c.y - 40, 20, 'user', S.mut),
    txt(ox + 70, c.y - 48, w - 84, 'Alfredo', 13, { color: S.ink, weight: 700, font: S.head, name: 'Bio card name' }),
    txt(ox + 70, c.y - 30, w - 84, 'ILLUSTRATION + CAD', 8, { color: S.mut, font: S.mono, caps: true, name: 'Bio card role' }),
    line(ox + 14, c.y + 4, w - 28, S.border, 1),
    txt(ox + 14, c.y + 16, w - 28, 'Editors, print systems, kit libraries. Boards live local first.', 10, { color: S.mut, name: 'Bio card body' }),
    ...btn(S, ox + 14, c.y + 44, 100, 26, 'Follow', 'ghost')]; },
  closing: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    txt(ox, c.y - 50, w, 'READY WHEN YOU ARE', 22, { color: S.ink, weight: 700, font: S.head, caps: true, name: 'Closing headline' }),
    txt(ox, c.y - 8, w, 'Four kit flavors. Zero fake parts.', 11, { color: S.mut, name: 'Closing body' }),
    ...btn(S, ox, c.y + 22, 130, 34, 'Start building', 'solid')]; },
  'closing-banner': (S, c, m) => { const w = W(320, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 48, w, 96, S.accent, { cornerRadius: S.radius, name: 'Closing banner' }),
    txt(ox + 20, c.y - 26, w - 40, 'SHIP YOUR NEXT PAGE TODAY', 18, { color: S.accentInk, weight: 700, font: S.head, caps: true, name: 'Banner headline' }),
    txt(ox + 20, c.y + 8, w - 40, 'Free tier, no card.', 10, { color: S.accentInk, name: 'Banner body' }),
    rect(ox + w - 108, c.y - 16, 88, 32, S.accentInk, { cornerRadius: S.radius, name: 'Banner button' }),
    txt(ox + w - 92, c.y - 6, 60, 'START', 11, { color: S.accent, weight: 700, font: S.mono, caps: true, name: 'Banner button label' })]; },
  'closing-card': (S, c, m) => { const w = W(240, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 76, w, 152, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Closing card' }),
    icn(ox + 16, c.y - 60, 20, 'zap', S.accent),
    txt(ox + 16, c.y - 30, w - 32, 'One more board before you go?', 14, { color: S.ink, weight: 700, font: S.head, name: 'Closing card title' }),
    txt(ox + 16, c.y - 6, w - 32, 'Your last board saves automatically, even offline.', 10, { color: S.mut, name: 'Closing card body' }),
    ...btn(S, ox + 16, c.y + 40, w - 32, 30, 'Keep building', 'solid')]; },
  download: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    ...headBlock(S, ox, c.y - 70, w, 'DOWNLOAD', 'Take the kit with you', undefined, 18),
    ...btn(S, ox, c.y + 8, Math.round((w - 10) / 2), 34, 'macOS', 'solid'),
    ...btn(S, ox + Math.round((w - 10) / 2) + 10, c.y + 8, Math.round((w - 10) / 2), 34, 'Windows', 'ghost'),
    txt(ox, c.y + 58, w, 'v2.4 · 38 MB · Apple silicon + x64', 9, { color: S.mut, font: S.mono, name: 'Download meta' })]; },
  'download-installer': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 60, w, 120, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Installer frame' }),
    icn(ox + 16, c.y - 44, 22, 'package', S.accent),
    txt(ox + 48, c.y - 42, w - 64, 'ink-studio-2.4.dmg', 12, { color: S.ink, weight: 600, font: S.mono, name: 'Installer file' }),
    txt(ox + 48, c.y - 24, w - 64, '38.2 MB · signed · Dec 4', 9, { color: S.mut, font: S.mono, name: 'Installer meta' }),
    line(ox + 14, c.y - 8, w - 28, S.border, 1),
    ...btn(S, ox + 14, c.y + 6, w - 28, 30, 'Download', 'solid'),
    rect(ox + 14, c.y + 44, w - 28, 4, S.surface2, { cornerRadius: 2, name: 'Installer bar track' }),
    rect(ox + 14, c.y + 44, (w - 28) * 0.35, 4, S.accent, { cornerRadius: 2, name: 'Installer bar fill' })]; },
  'keys-table': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; const rows: string[][] = [['B', 'Brush'], ['V', 'Select'], ['A', 'Direct select'], ['E', 'Artboard options']];
    const out: SceneNode[] = [rect(ox, c.y - 70, w, 140, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Keys frame' }), txt(ox + 14, c.y - 58, w - 28, 'SHORTCUTS', 10, { color: S.mut, font: S.mono, caps: true, name: 'Keys title' })];
    rows.forEach((r, i) => { out.push(rect(ox + 14, c.y - 36 + i * 24, 22, 18, S.surface2, { stroke: S.border, strokeWidth: 1, cornerRadius: S.radius, name: 'Key ' + r[0] })); out.push(txt(ox + 20, c.y - 34 + i * 24, 20, r[0], 9, { color: S.ink, font: S.mono, name: 'Key label ' + r[0] })); out.push(txt(ox + 46, c.y - 33 + i * 24, w - 60, r[1], 10, { color: S.mut, name: 'Key action ' + i })); });
    return out; },
  'profile-form': (S, c, m) => { const w = W(250, m); const ox = c.x - w / 2; return [
    ...headBlock(S, ox, c.y - 96, w, 'PROFILE', 'Your studio details', undefined, 16),
    ...field(S, ox, c.y - 22, w, 30, 'Display name'),
    ...field(S, ox, c.y + 16, w, 30, 'Email', 'mail'),
    ...checkRow(S, ox, c.y + 60, 'Show boards on my profile', false),
    ...btn(S, ox, c.y + 88, 110, 30, 'Save changes', 'solid')]; },
  prose: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    txt(ox, c.y - 70, w, 'On real parts', 18, { color: S.ink, weight: 700, font: S.head, name: 'Prose title' }),
    txt(ox, c.y - 40, w, 'A kit that ships as pictures is a mood board. A kit that ships as parts is a tool: you take it apart, retype it, repaint it, and it becomes your page.', 11, { color: S.ink, name: 'Prose paragraph 1' }),
    txt(ox, c.y + 14, w, 'So every block here is real nodes. Select anything and change it.', 11, { color: S.mut, name: 'Prose paragraph 2' })]; },
  'settings-screen': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 96, w, 192, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Settings panel' }),
    txt(ox + 14, c.y - 84, w - 28, 'Settings', 13, { color: S.ink, weight: 700, font: S.head, name: 'Settings title' }),
    ...menuRow(S, ox + 6, c.y - 60, w - 12, 'user', 'Account'),
    ...menuRow(S, ox + 6, c.y - 28, w - 12, 'globe', 'Cloud sync'),
    ...menuRow(S, ox + 6, c.y + 4, w - 12, 'bell', 'Notifications'),
    ...menuRow(S, ox + 6, c.y + 36, w - 12, 'shield', 'Privacy'),
    line(ox + 12, c.y + 70, w - 24, S.border, 1),
    ...clean([icn(ox + 16, c.y + 80, 14, 'x', S.mut), txt(ox + 38, c.y + 81, 100, 'Sign out', 10, { color: S.mut, name: 'Settings signout' })])]; },
  inbox: (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; const rows: [string, string, boolean][] = [['Mara · Poly Studio', 'Kit looks perfect on the phone', true], ['Dev · Kern & Co', 'Re: pricing page blocks', false], ['Sia · Riso Co', 'Boards synced, thanks!', false]];
    const out: SceneNode[] = [rect(ox, c.y - 88, w, 176, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius + 2, name: 'Inbox panel' })];
    rows.forEach((r, i) => { out.push(...clean([r[2] ? rect(ox + 12, c.y - 62 + i * 52, 8, 8, S.accent, { cornerRadius: 4, name: 'Unread dot ' + i }) : null, txt(ox + (r[2] ? 28 : 14), c.y - 66 + i * 52, w - 40, r[0], 10, { color: S.ink, weight: r[2] ? 600 : 400, name: 'Inbox sender ' + i }), txt(ox + (r[2] ? 28 : 14), c.y - 50 + i * 52, w - 40, r[1], 10, { color: S.mut, name: 'Inbox preview ' + i }), i < 2 ? line(ox + 12, c.y - 34 + i * 52, w - 24, S.border, 1) : null])); });
    return out; },
  overview: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; const col = Math.round((w - 16) / 3);
    return [rect(ox, c.y - 90, w, 180, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Overview panel' }),
      txt(ox + 14, c.y - 78, 120, 'DASHBOARD', 10, { color: S.mut, font: S.mono, caps: true, name: 'Overview title' }),
      ...[0, 1, 2].map((i) => rect(ox + 14 + i * (col + 4), c.y - 58, col, 44, S.surface2, { cornerRadius: S.radius, name: 'Stat card ' + i })),
      txt(ox + 20, c.y - 44, col, '47', 14, { color: S.ink, weight: 700, font: S.head, name: 'Overview stat 1' }),
      txt(ox + 20 + col + 4, c.y - 44, col, '9', 14, { color: S.ink, weight: 700, font: S.head, name: 'Overview stat 2' }),
      txt(ox + 20 + 2 * (col + 4), c.y - 44, col, '99%', 14, { color: S.ink, weight: 700, font: S.head, name: 'Overview stat 3' }),
      rect(ox + 14, c.y - 4, w - 28, 60, S.surface2, { cornerRadius: S.radius, name: 'Chart panel' }),
      line(ox + 24, c.y + 40, 40, S.accent, 3), line(ox + 70, c.y + 24, 40, S.accent2, 3), line(ox + 116, c.y + 32, 40, S.mut, 3),
      ...menuRow(S, ox + 6, c.y + 66, w - 12, 'layers', 'Recent boards', true)]; },
  'not-found': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; return [
    txt(ox, c.y - 48, w, '404', 48, { color: S.accent, weight: 700, font: S.head, name: '404 numeral' }),
    txt(ox, c.y + 26, w, 'This artboard moved or never existed.', 11, { color: S.mut, name: '404 body' }),
    ...btn(S, ox, c.y + 52, 130, 32, 'Back to boards', 'solid')]; },
  'not-found-links': (S, c, m) => { const w = W(260, m); const ox = c.x - w / 2; return [
    txt(ox, c.y - 44, w, '404', 40, { color: S.accent, weight: 700, font: S.head, name: '404 links numeral' }),
    txt(ox, c.y + 12, w, 'Nothing here. Try one of these:', 11, { color: S.mut, name: '404 links body' }),
    txt(ox, c.y + 34, w / 2 - 8, '→ All kits', 11, { color: S.accent, name: '404 link 1' }),
    txt(ox + w / 2 + 8, c.y + 34, w / 2 - 8, '→ Boards', 11, { color: S.accent, name: '404 link 2' }),
    txt(ox, c.y + 54, w / 2 - 8, '→ Docs', 11, { color: S.accent, name: '404 link 3' }),
    txt(ox + w / 2 + 8, c.y + 54, w / 2 - 8, '→ Support', 11, { color: S.accent, name: '404 link 4' })]; },
  'site-header': (S, c, m) => { const w = W(320, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 24, w, 48, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Header bar' }),
    rect(ox + 14, c.y - 10, 14, 14, S.accent, { cornerRadius: 3, name: 'Logo mark' }),
    txt(ox + 34, c.y - 7, 70, 'INK', 13, { color: S.ink, weight: 700, font: S.head, caps: true, name: 'Logo wordmark' }),
    ...navLinks(S, ox + 110, c.y - 6, ['Kits', 'Docs', 'Pricing'], 14),
    ...btn(S, ox + w - 76, c.y - 14, 62, 28, 'Sign up', 'solid')]; },
  'site-header-capsule': (S, c, m) => { const w = W(280, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 22, w, 44, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: 22, name: 'Capsule header' }),
    rect(ox + 14, c.y - 8, 12, 12, S.accent, { cornerRadius: 6, name: 'Logo dot' }),
    txt(ox + 32, c.y - 6, 56, 'INK', 12, { color: S.ink, weight: 700, font: S.head, caps: true, name: 'Capsule wordmark' }),
    ...navLinks(S, ox + 96, c.y - 5, ['Kits', 'Docs'], 12),
    ...btn(S, ox + w - 70, c.y - 12, 56, 24, 'Try', 'solid')]; },
  'site-header-masthead': (S, c, m) => { const w = W(320, m); const ox = c.x - w / 2; return [
    txt(ox, c.y - 34, w, 'INK STUDIO', 24, { color: S.ink, weight: 700, font: S.head, caps: true, name: 'Masthead title' }),
    txt(ox, c.y - 2, w / 2 - 8, 'EST. 2026 · PRINT SYSTEMS', 8, { color: S.mut, font: S.mono, caps: true, name: 'Masthead meta left' }),
    txt(ox + w / 2 + 8, c.y - 2, w / 2 - 8, 'ISSUE 07 · BLOCKS', 8, { color: S.mut, font: S.mono, caps: true, name: 'Masthead meta right' }),
    line(ox, c.y + 14, w, S.ink, S.sw + 1),
    line(ox, c.y + 18, w, S.border, 1),
    ...navLinks(S, ox, c.y + 28, ['KITS', 'DOCS', 'JOURNAL', 'ABOUT', 'CONTACT'], 18)]; },
  'top-bar': (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 22, w, 44, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Top bar' }),
    icn(ox + 12, c.y - 8, 16, 'chevron-left', S.ink),
    txt(ox + w / 2 - 30, c.y - 7, 70, 'My first board', 11, { color: S.ink, weight: 600, name: 'Top bar title' }),
    icn(ox + w - 52, c.y - 8, 16, 'search', S.mut), icn(ox + w - 30, c.y - 8, 16, 'plus', S.mut)]; },
  'sidebar-nav': (S, c, m) => { const w = W(180, m); const ox = c.x - w / 2; return [
    rect(ox, c.y - 90, w, 180, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Sidebar panel' }),
    txt(ox + 12, c.y - 78, w - 24, 'WORKSPACE', 9, { color: S.mut, font: S.mono, caps: true, name: 'Sidebar title' }),
    ...menuRow(S, ox + 6, c.y - 62, w - 12, 'layers', 'Boards', true),
    ...menuRow(S, ox + 6, c.y - 30, w - 12, 'package', 'Kits'),
    ...menuRow(S, ox + 6, c.y + 2, w - 12, 'clock', 'History'),
    ...menuRow(S, ox + 6, c.y + 34, w - 12, 'settings', 'Settings'),
    line(ox + 10, c.y + 70, w - 20, S.border, 1),
    txt(ox + 12, c.y + 78, w - 24, '2.4.0 · OG', 8, { color: S.mut, font: S.mono, name: 'Sidebar version' })]; },
});

const benefitCol = (S: KitStyle, x: number, y: number, w: number, iconId: string, title: string, body: string): SceneNode[] => [
  rect(x, y, w, 110, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Benefit card' }),
  icn(x + 14, y + 14, 18, iconId, S.accent),
  txt(x + 14, y + 42, w - 28, title, 12, { color: S.ink, weight: 600, font: S.head, caps: S.caps, name: 'Benefit title' }),
  txt(x + 14, y + 64, w - 28, body, 10, { color: S.mut, name: 'Benefit body' }),
];

Object.assign(SLUGS, {
  benefits: (S, c, m) => { const w = W(300, m); const ox = c.x - w / 2;
    return [...headBlock(S, ox, c.y - 100, w, 'BENEFITS', 'Why studios switch', undefined, 18),
      ...benefitCol(S, ox, c.y - 34, Math.round((w - 20) / 2), 'zap', 'Drops in a tap', 'Real nodes land where you point.'),
      ...benefitCol(S, ox + Math.round((w - 20) / 2) + 20, c.y - 34, Math.round((w - 20) / 2), 'layers', 'Stays yours', 'No lock-in, plain vectors.')]; },
  'benefits-columns': (S, c, m) => { const w = W(310, m); const ox = c.x - w / 2; const cw = Math.round((w - 24) / 3);
    return [rect(ox, c.y - 76, w, 152, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Benefits frame' }),
      ...benefitCol(S, ox + 12, c.y - 64, cw, 'star', 'Curated', 'Blocks art-directed, not scraped.'),
      ...benefitCol(S, ox + 12 + cw + 6, c.y - 64, cw, 'layers', 'Editable', 'Type, color, icons swap free.'),
      ...benefitCol(S, ox + 12 + 2 * (cw + 6), c.y - 64, cw, 'shield', 'Local-first', 'Boards save on device.')]; },
});

/* dispatcher */

/* Sections whose builders emit bare text on the board get an automatic
   surface frame so they stay readable on any board background. */
const BARE_SECTIONS = new Set([
  'stats', 'process', 'process-track', 'testimonials-ledger', 'blog-index',
  'blog-index-feature', 'closing', 'footer-statement', 'waitlist',
  'waitlist-proof', 'contact', 'contact-channels', 'download', 'about',
  'about-pull', 'not-found', 'not-found-links', 'bio', 'prose',
  'showcase', 'showcase-feature', 'bento',
]);

function sectionFrame(S: KitStyle, nodes: SceneNode[]): SceneNode[] {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of nodes) {
    minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.width); maxY = Math.max(maxY, n.y + n.height);
  }
  const pad = 16;
  const fr = rect(minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad, S.surface, {
    stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Section frame',
  });
  return [fr, ...nodes];
}

export function buildKitBlock(
  tokens: DesignTokens,
  flavor: KitFlavor,
  slug: string,
  c: C,
  maxW: number,
): SceneNode[] {
  const S = STYLES[flavor] || STYLES.industrial;
  const build = SLUGS[slug];
  if (build) {
    const nodes = build(S, c, Math.max(120, maxW));
    return BARE_SECTIONS.has(slug) ? sectionFrame(S, nodes) : nodes;
  }
  const w = W(240, Math.max(120, maxW));
  const ox = c.x - w / 2;
  return [
    rect(ox, c.y - 56, w, 112, S.surface, { stroke: S.border, strokeWidth: S.sw, cornerRadius: S.radius, name: 'Block frame' }),
    txt(ox + 14, c.y - 44, w - 28, slug.toUpperCase().replace(/-/g, ' '), 10, { color: S.mut, font: S.mono, caps: true, name: 'Block tag' }),
    txt(ox + 14, c.y - 24, w - 28, 'Kit block · ' + flavor, 14, { color: S.ink, weight: 700, font: S.head, name: 'Block title' }),
    txt(ox + 14, c.y + 6, w - 28, 'Real nodes: select any part to retype, recolor or swap the icon.', 10, { color: S.mut, name: 'Block body' }),
  ];
}
