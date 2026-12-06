/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { Artboard, SceneNode } from '../types';
import { clamp, uid } from './vectorMath';
import { svgPathDToAnchors } from './vectorExtract';

interface FigmaPaint {
  type: string;
  color?: { r: number; g: number; b: number; a?: number };
  opacity?: number;
}

interface FigmaNodeInput {
  id?: string;
  name?: string;
  type?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  opacity?: number;
  cornerRadius?: number;
  fills?: FigmaPaint[];
  strokes?: FigmaPaint[];
  strokeWeight?: number;
  characters?: string;
  style?: { fontSize?: number; fontWeight?: number; fontFamily?: string };
  children?: FigmaNodeInput[];
}

function rgbaToHex(c?: { r: number; g: number; b: number }): string {
  if (!c) return '#13151A';
  const toHex = (n: number) =>
    clamp(Math.round(n * 255), 0, 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`;
}

/**
 * Import a Figma plugin JSON payload (document/frame/nodes array) and map onto SceneNode[].
 */
export function importFigmaJson(rawJson: string): { nodes: SceneNode[]; artboard?: Partial<Artboard>; count: number } {
  const parsed = JSON.parse(rawJson);
  const collected: SceneNode[] = [];
  let artboardPatch: Partial<Artboard> | undefined;

  const visit = (node: FigmaNodeInput, offsetX = 0, offsetY = 0) => {
    if (!node || typeof node !== 'object') return;
    const nx = (node.x || 0) + offsetX;
    const ny = (node.y || 0) + offsetY;
    const nw = Math.max(8, node.width || 100);
    const nh = Math.max(8, node.height || 100);

    if (node.type === 'FRAME' || node.type === 'CANVAS' || node.type === 'DOCUMENT') {
      if (node.type === 'FRAME' && !artboardPatch) {
        artboardPatch = {
          name: node.name || 'Imported Figma Frame',
          width: nw,
          height: nh,
        };
      }
      if (Array.isArray(node.children)) {
        node.children.forEach((child) => visit(child, node.type === 'FRAME' ? 0 : nx, node.type === 'FRAME' ? 0 : ny));
      }
      return;
    }

    const solidFill = node.fills?.find((f) => f.type === 'SOLID' && f.color);
    const solidStroke = node.strokes?.find((s) => s.type === 'SOLID' && s.color);
    const fillHex = solidFill ? rgbaToHex(solidFill.color) : '#2563EB';
    const strokeHex = solidStroke ? rgbaToHex(solidStroke.color) : 'transparent';

    let mappedType: SceneNode['type'] = 'rect';
    if (node.type === 'ELLIPSE') mappedType = 'ellipse';
    else if (node.type === 'TEXT') mappedType = 'text';
    else if (node.type === 'STAR') mappedType = 'star';
    else if (node.type === 'REGULAR_POLYGON') mappedType = 'polygon';
    else if (node.type === 'LINE') mappedType = 'line';

    collected.push({
      id: uid('fig'),
      name: node.name || mappedType,
      type: mappedType,
      x: Math.round(nx),
      y: Math.round(ny),
      width: Math.round(nw),
      height: Math.round(nh),
      rotation: node.rotation || 0,
      scaleX: 1,
      scaleY: 1,
      fill: fillHex,
      stroke: strokeHex,
      strokeWidth: node.strokeWeight || 0,
      opacity: node.opacity ?? 1,
      blendMode: 'normal',
      visible: true,
      locked: false,
      cornerRadius: node.cornerRadius || 0,
      text: node.characters || (mappedType === 'text' ? node.name || 'Figma Text' : undefined),
      fontSize: node.style?.fontSize || 20,
      fontWeight: node.style?.fontWeight || 600,
      fontFamily: node.style?.fontFamily,
      effects: [],
      keyframes: {},
      staggerMs: 0,
    });

    if (Array.isArray(node.children)) {
      node.children.forEach((child) => visit(child, nx, ny));
    }
  };

  if (Array.isArray(parsed)) {
    parsed.forEach((item) => visit(item));
  } else if (parsed.document) {
    visit(parsed.document);
  } else if (Array.isArray(parsed.nodes)) {
    parsed.nodes.forEach((item: FigmaNodeInput) => visit(item));
  } else {
    visit(parsed);
  }

  return { nodes: collected, artboard: artboardPatch, count: collected.length };
}

/**
 * Parse basic SVG markup into editable SceneNodes cleanly using XML DOMParser.
 */
export function importSvgString(rawSvg: string): SceneNode[] {
  if (typeof DOMParser === 'undefined') return [];
  const doc = new DOMParser().parseFromString(rawSvg, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg) return [];

  const created: SceneNode[] = [];
  const elements = svg.querySelectorAll('rect, circle, ellipse, line, text');
  elements.forEach((el, idx) => {
    const tag = el.tagName.toLowerCase();
    const fillAttr = el.getAttribute('fill');
    const fill = fillAttr && fillAttr !== 'none' ? fillAttr : '#EB631B';
    const strokeAttr = el.getAttribute('stroke');
    const stroke = strokeAttr && strokeAttr !== 'none' ? strokeAttr : 'transparent';
    const strokeWidth = parseFloat(el.getAttribute('stroke-width') || '0') || 0;
    const opacity = parseFloat(el.getAttribute('opacity') || '1');

    if (tag === 'rect') {
      created.push({
        id: uid('svg'),
        name: el.getAttribute('id') || `SVG Rect ${idx + 1}`,
        type: 'rect',
        x: Math.round(parseFloat(el.getAttribute('x') || '40')),
        y: Math.round(parseFloat(el.getAttribute('y') || '40')),
        width: Math.max(12, Math.round(parseFloat(el.getAttribute('width') || '120'))),
        height: Math.max(12, Math.round(parseFloat(el.getAttribute('height') || '80'))),
        cornerRadius: Math.round(parseFloat(el.getAttribute('rx') || '0')),
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        fill,
        stroke,
        strokeWidth,
        opacity: Number.isFinite(opacity) ? opacity : 1,
        blendMode: 'normal',
        visible: true,
        locked: false,
        effects: [],
        keyframes: {},
        staggerMs: 0,
      });
    } else if (tag === 'circle' || tag === 'ellipse') {
      const cx = parseFloat(el.getAttribute('cx') || '80');
      const cy = parseFloat(el.getAttribute('cy') || '80');
      const rx = parseFloat(el.getAttribute(tag === 'circle' ? 'r' : 'rx') || '40');
      const ry = parseFloat(el.getAttribute(tag === 'circle' ? 'r' : 'ry') || String(rx));
      created.push({
        id: uid('svg'),
        name: el.getAttribute('id') || `SVG Ellipse ${idx + 1}`,
        type: 'ellipse',
        x: Math.round(cx - rx),
        y: Math.round(cy - ry),
        width: Math.max(12, Math.round(rx * 2)),
        height: Math.max(12, Math.round(ry * 2)),
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        fill,
        stroke,
        strokeWidth,
        opacity: Number.isFinite(opacity) ? opacity : 1,
        blendMode: 'normal',
        visible: true,
        locked: false,
        effects: [],
        keyframes: {},
        staggerMs: 0,
      });
    } else if (tag === 'line') {
      const x1 = parseFloat(el.getAttribute('x1') || '40');
      const y1 = parseFloat(el.getAttribute('y1') || '40');
      const x2 = parseFloat(el.getAttribute('x2') || '180');
      const y2 = parseFloat(el.getAttribute('y2') || '40');
      created.push({
        id: uid('svg'),
        name: el.getAttribute('id') || `SVG Line ${idx + 1}`,
        type: 'line',
        x: Math.round(Math.min(x1, x2)),
        y: Math.round(Math.min(y1, y2)),
        width: Math.max(12, Math.round(Math.abs(x2 - x1))),
        height: Math.max(4, Math.round(Math.abs(y2 - y1))),
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        fill: 'transparent',
        stroke: stroke !== 'transparent' ? stroke : fill,
        strokeWidth: Math.max(2, strokeWidth || 3),
        opacity: Number.isFinite(opacity) ? opacity : 1,
        blendMode: 'normal',
        visible: true,
        locked: false,
        effects: [],
        keyframes: {},
        staggerMs: 0,
      });
    } else if (tag === 'text') {
      const fs = parseFloat(el.getAttribute('font-size') || '20') || 20;
      const txt = (el.textContent || 'SVG Text').trim();
      created.push({
        id: uid('svg'),
        name: txt.slice(0, 20) || `SVG Text ${idx + 1}`,
        type: 'text',
        x: Math.round(parseFloat(el.getAttribute('x') || '40')),
        y: Math.round(parseFloat(el.getAttribute('y') || '60') - fs),
        width: Math.max(60, txt.length * fs * 0.6),
        height: Math.round(fs * 1.4),
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        fill,
        stroke: 'transparent',
        strokeWidth: 0,
        opacity: Number.isFinite(opacity) ? opacity : 1,
        blendMode: 'normal',
        visible: true,
        locked: false,
        text: txt,
        fontSize: fs,
        fontWeight: 700,
        effects: [],
        keyframes: {},
        staggerMs: 0,
      });
    }
  });

  // Vector paths: real bezier anchors so imported geometry stays editable
  svg.querySelectorAll('path').forEach((el, idx) => {
    const d = el.getAttribute('d');
    if (!d) return;
    const parsed = svgPathDToAnchors(d);
    if (parsed.anchors.length < 2) return;
    const hasGaps = parsed.anchors.some((a) => a.gap);
    const fillAttr = el.getAttribute('fill');
    const strokeAttr = el.getAttribute('stroke');
    const opacity = parseFloat(el.getAttribute('opacity') || '1');
    const strokeWidth = parseFloat(el.getAttribute('stroke-width') || '0') || 0;
    const evenOdd = (el.getAttribute('fill-rule') || '') === 'evenodd';
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const a of parsed.anchors) {
      minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x);
      minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y);
    }
    const x = Math.floor(minX);
    const y = Math.floor(minY);
    const w = Math.max(12, Math.ceil(maxX - minX));
    const h = Math.max(12, Math.ceil(maxY - minY));
    for (const a of parsed.anchors) {
      a.x -= x; a.y -= y;
      a.inX -= x; a.inY -= y;
      a.outX -= x; a.outY -= y;
    }
    created.push({
      id: uid('svg'),
      name: el.getAttribute('id') || `Vector Path ${idx + 1}`,
      type: 'path',
      x,
      y,
      width: w,
      height: h,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      fill: fillAttr && fillAttr !== 'none' ? fillAttr : 'transparent',
      stroke: strokeAttr && strokeAttr !== 'none' ? strokeAttr : 'transparent',
      strokeWidth: strokeAttr && strokeAttr !== 'none' ? Math.max(1, strokeWidth) : 0,
      opacity: Number.isFinite(opacity) ? opacity : 1,
      blendMode: 'normal',
      visible: true,
      locked: false,
      anchors: parsed.anchors,
      anchorsModified: true,
      evenOdd,
      closed: hasGaps ? false : parsed.closed,
      effects: [],
      keyframes: {},
      staggerMs: 0,
    });
  });

  return created;
}

/**
 * Bounded Figma Plugin Runtime Shim: executes simple `figma.*` scripts safely
 * in a restricted Function scope and collects created layers onto the active board.
 */
export async function runFigmaPluginShim(
  rawCode: string,
  existingNodes: SceneNode[],
  selectedIds: string[],
  _artboard: Artboard,
  onUiShow?: (htmlMsg: string) => void
): Promise<{ createdNodes: SceneNode[]; notice?: string }> {
  const created: SceneNode[] = [];
  const nodeMap = new Map<any, SceneNode>();

  const makeProxy = (node: SceneNode) => {
    nodeMap.set(node.id, node);
    return {
      get id() {
        return node.id;
      },
      get type() {
        return node.type.toUpperCase();
      },
      get name() {
        return node.name;
      },
      set name(v: string) {
        node.name = String(v || node.name);
      },
      get x() {
        return node.x;
      },
      set x(v: number) {
        if (Number.isFinite(v)) node.x = Math.round(v);
      },
      get y() {
        return node.y;
      },
      set y(v: number) {
        if (Number.isFinite(v)) node.y = Math.round(v);
      },
      get width() {
        return node.width;
      },
      get height() {
        return node.height;
      },
      get opacity() {
        return node.opacity;
      },
      set opacity(v: number) {
        if (Number.isFinite(v)) node.opacity = clamp(v, 0, 1);
      },
      get cornerRadius() {
        return node.cornerRadius ?? 0;
      },
      set cornerRadius(v: number) {
        if (Number.isFinite(v)) node.cornerRadius = Math.max(0, Math.round(v));
      },
      get characters() {
        return node.text || '';
      },
      set characters(v: string) {
        node.text = String(v || '');
      },
      get fontSize() {
        return node.fontSize || 20;
      },
      set fontSize(v: number) {
        if (Number.isFinite(v)) node.fontSize = clamp(Math.round(v), 8, 120);
      },
      set fills(paints: FigmaPaint[]) {
        const solid = Array.isArray(paints) ? paints.find((p) => p?.type === 'SOLID' && p.color) : null;
        if (solid) node.fill = rgbaToHex(solid.color);
      },
      set strokes(paints: FigmaPaint[]) {
        const solid = Array.isArray(paints) ? paints.find((p) => p?.type === 'SOLID' && p.color) : null;
        if (solid) {
          node.stroke = rgbaToHex(solid.color);
          if (node.strokeWidth === 0) node.strokeWidth = 2;
        }
      },
      set strokeWeight(w: number) {
        if (Number.isFinite(w)) node.strokeWidth = Math.max(0, w);
      },
      resize(w: number, h: number) {
        if (Number.isFinite(w)) node.width = Math.max(8, Math.round(w));
        if (Number.isFinite(h)) node.height = Math.max(8, Math.round(h));
      },
      appendChild(childProxy: any) {
        if (childProxy && childProxy.__raw) {
          const childNode = childProxy.__raw as SceneNode;
          childNode.x += node.x;
          childNode.y += node.y;
          if (!created.includes(childNode)) created.push(childNode);
        }
      },
      __raw: node,
    };
  };

  const baseFactory = (type: SceneNode['type'], defaultName: string, w = 140, h = 90) => {
    const node: SceneNode = {
      id: uid('plug'),
      name: defaultName,
      type,
      x: 44 + created.length * 16,
      y: 260 + created.length * 16,
      width: w,
      height: h,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      fill: type === 'text' ? '#F4EFE6' : '#EB631B',
      stroke: 'transparent',
      strokeWidth: 0,
      opacity: 1,
      blendMode: 'normal',
      visible: true,
      locked: false,
      cornerRadius: type === 'rect' ? 8 : undefined,
      text: type === 'text' ? 'Plugin Text' : undefined,
      fontSize: type === 'text' ? 22 : undefined,
      fontWeight: type === 'text' ? 700 : undefined,
      effects: [],
      keyframes: {},
      staggerMs: 0,
    };
    created.push(node);
    return makeProxy(node);
  };

  let noticeMsg: string | undefined;
  const figmaShim: any = {
    createRectangle: () => baseFactory('rect', 'Plugin Rectangle', 160, 100),
    createEllipse: () => baseFactory('ellipse', 'Plugin Ellipse', 110, 110),
    createStar: () => baseFactory('star', 'Plugin Star', 110, 110),
    createPolygon: () => baseFactory('polygon', 'Plugin Polygon', 110, 110),
    createLine: () => baseFactory('line', 'Plugin Line', 140, 4),
    createText: () => baseFactory('text', 'Plugin Text', 180, 36),
    createFrame: () => {
      const f = baseFactory('rect', 'Plugin Frame', 280, 200);
      f.__raw.fill = '#18181B';
      f.__raw.stroke = '#3F3F46';
      f.__raw.strokeWidth = 1;
      return f;
    },
    loadFontAsync: async () => Promise.resolve(),
    notify: (msg: string) => {
      noticeMsg = String(msg);
    },
    closePlugin: (msg?: string) => {
      if (msg) noticeMsg = String(msg);
    },
    showUI: (html: string) => {
      if (onUiShow) onUiShow(String(html || ''));
    },
    ui: {
      onmessage: null as any,
      postMessage: () => {},
      resize: () => {},
    },
    viewport: {
      scrollAndZoomIntoView: () => {},
    },
    currentPage: {
      selection: existingNodes.filter((n) => selectedIds.includes(n.id)).map((n) => makeProxy(n)),
      appendChild: (p: any) => {
        if (p?.__raw && !created.includes(p.__raw)) created.push(p.__raw);
      },
    },
  };

  // Strip basic TypeScript type annotations / import lines so simple code.ts or code.js can run
  const cleanJs = rawCode
    .replace(/^\s*import\s+.*?;?\s*$/gm, '')
    .replace(/:\s*(SceneNode|FrameNode|RectangleNode|TextNode|EllipseNode|any|string|number|boolean|void)\b/g, '');

  // Bounded execution shadowing host globals
  const runner = new Function(
    'figma',
    'window',
    'document',
    'fetch',
    'localStorage',
    'sessionStorage',
    `"use strict"; return (async () => { ${cleanJs} })();`
  );
  await runner(figmaShim, undefined, undefined, undefined, undefined, undefined);

  return { createdNodes: created, notice: noticeMsg };
}

/**
 * Export the current scene graph as a complete Figma Plugin package (manifest.json + code.ts + scene JSON).
 */
export function exportFigmaPluginPackage(nodes: SceneNode[], artboard: Artboard): {
  manifestJson: string;
  pluginCodeTs: string;
  sceneJson: string;
} {
  const manifest = {
    name: `${artboard.name} Bridge`,
    id: 'ink-studio-figma-bridge',
    api: '1.0.0',
    main: 'code.js',
    editorType: ['figma'],
  };

  const figmaNodes = nodes.map((n) => {
    const fillHex = typeof n.fill === 'string' ? n.fill : n.fill.stops[0].color;
    const rgb = hexToRgb01(fillHex);
    return {
      id: n.id,
      name: n.name,
      type:
        n.type === 'ellipse'
          ? 'ELLIPSE'
          : n.type === 'text'
          ? 'TEXT'
          : n.type === 'star'
          ? 'STAR'
          : n.type === 'polygon'
          ? 'REGULAR_POLYGON'
          : n.type === 'line'
          ? 'LINE'
          : 'RECTANGLE',
      x: Math.round(n.x),
      y: Math.round(n.y),
      width: Math.round(n.width),
      height: Math.round(n.height),
      rotation: n.rotation,
      opacity: n.opacity,
      cornerRadius: n.cornerRadius || 0,
      fills: [{ type: 'SOLID', color: rgb }],
      characters: n.text || n.cardTitle,
      style:
        n.type === 'text'
          ? { fontSize: n.fontSize || 20, fontWeight: n.fontWeight || 600, fontFamily: n.fontFamily }
          : undefined,
    };
  });

  const scenePayload = {
    name: artboard.name,
    type: 'FRAME',
    width: artboard.width,
    height: artboard.height,
    children: figmaNodes,
  };

  const pluginCodeTs = `// Auto-generated Figma Plugin code from Remix: Ink Studio
const SCENE = ${JSON.stringify(scenePayload, null, 2)};

async function run() {
  const frame = figma.createFrame();
  frame.name = SCENE.name;
  frame.resize(SCENE.width, SCENE.height);

  for (const item of SCENE.children) {
    let node: SceneNode;
    if (item.type === "ELLIPSE") {
      node = figma.createEllipse();
    } else if (item.type === "STAR") {
      node = figma.createStar();
    } else if (item.type === "REGULAR_POLYGON") {
      node = figma.createPolygon();
    } else if (item.type === "TEXT") {
      const textNode = figma.createText();
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      textNode.characters = item.characters || item.name;
      node = textNode;
    } else {
      const rect = figma.createRectangle();
      rect.cornerRadius = item.cornerRadius || 0;
      node = rect;
    }
    node.name = item.name;
    node.x = item.x;
    node.y = item.y;
    if ("resize" in node) node.resize(item.width, item.height);
    if ("fills" in node && item.fills) node.fills = item.fills;
    node.opacity = item.opacity ?? 1;
    frame.appendChild(node);
  }

  figma.currentPage.appendChild(frame);
  figma.viewport.scrollAndZoomIntoView([frame]);
  figma.closePlugin("Imported " + SCENE.children.length + " layers.");
}
run();
`;

  return {
    manifestJson: JSON.stringify(manifest, null, 2),
    pluginCodeTs,
    sceneJson: JSON.stringify(scenePayload, null, 2),
  };
}

function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { r: 0.1, g: 0.1, b: 0.12 };
  return {
    r: Number((parseInt(clean.slice(0, 2), 16) / 255).toFixed(3)),
    g: Number((parseInt(clean.slice(2, 4), 16) / 255).toFixed(3)),
    b: Number((parseInt(clean.slice(4, 6), 16) / 255).toFixed(3)),
  };
}
