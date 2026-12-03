/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { Artboard } from '../types';

const POSTER_W = 1080;
const POSTER_H = 1350;

function slug(s: string): string {
  return (s || 'poster').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'poster';
}

/**
 * Inlines every Google Fonts stylesheet the page already loaded, keeping only
 * the latin subset of each family, and swaps the woff2 URLs for data URIs so
 * the serialized SVG rasterizes with the real typefaces (an <img>-loaded SVG
 * cannot fetch external resources).
 */
async function inlineFontCss(): Promise<string> {
  const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[href*="fonts.googleapis.com"]'));
  const sheets = await Promise.all(
    links.map(async (link) => {
      try {
        const res = await fetch(link.href);
        if (!res.ok) return '';
        const css = await res.text();
        const latinOnly = css
          .split('/* ')
          .filter((block) => block.startsWith('latin */'))
          .map((block) => `/* ${block}`);
        const scoped = latinOnly.length > 0 ? latinOnly.join('\n') : css;
        const urls = Array.from(new Set(Array.from(scoped.matchAll(/url\((https:\/\/[^)]+)\)/g)).map((m) => m[1])));
        let out = scoped;
        await Promise.all(
          urls.map(async (u) => {
            try {
              const r = await fetch(u);
              if (!r.ok) return;
              const buf = new Uint8Array(await r.arrayBuffer());
              let bin = '';
              const chunk = 0x8000;
              for (let i = 0; i < buf.length; i += chunk) bin += String.fromCharCode(...buf.subarray(i, i + chunk));
              out = out.split(u).join(`data:font/woff2;base64,${btoa(bin)}`);
            } catch {
              /* that face falls back; the poster still renders */
            }
          })
        );
        return out;
      } catch {
        return '';
      }
    })
  );
  return sheets.filter(Boolean).join('\n');
}

/**
 * Renders the current board framed on a fixed 1080x1350 poster (the ADD brief
 * size, 4:5 like the school wall pins): clones the live board SVG, drops the
 * camera transform and editor chrome, maps the artboard rect onto the poster
 * with a centered fit, inlines the loaded webfonts and downloads the PNG.
 */
export async function exportPoster(opts: { artboard: Artboard }): Promise<void> {
  const ab = opts.artboard;
  const svg = document.querySelector('svg#board-svg') as SVGSVGElement | null;
  if (!svg) throw new Error('board svg not found');

  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(POSTER_W));
  clone.setAttribute('height', String(POSTER_H));
  clone.setAttribute('viewBox', `${ab.x} ${ab.y} ${ab.width} ${ab.height}`);
  clone.removeAttribute('class');
  clone.removeAttribute('style');

  const cam = clone.querySelector('#camera-g');
  if (cam) cam.removeAttribute('transform');
  clone.querySelector('#board-grid')?.remove();
  const frame = clone.querySelector('#artboard-frame');
  if (frame) frame.setAttribute('stroke', 'none');

  if (ab.background && ab.background !== 'transparent') {
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', String(ab.x));
    bg.setAttribute('y', String(ab.y));
    bg.setAttribute('width', String(ab.width));
    bg.setAttribute('height', String(ab.height));
    bg.setAttribute('fill', ab.background);
    clone.insertBefore(bg, clone.firstChild);
  }

  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = await inlineFontCss();
  clone.insertBefore(style, clone.firstChild);

  const loadSvg = async (xmlText: string): Promise<{ img: HTMLImageElement; url: string }> => {
    const blob = new Blob([xmlText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('poster raster failed'));
        img.src = url;
      });
      return { img, url };
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
  };

  let loaded: { img: HTMLImageElement; url: string };
  try {
    loaded = await loadSvg(new XMLSerializer().serializeToString(clone));
  } catch {
    // Best effort: font inlining is never fatal — retry without the injected css.
    style.remove();
    loaded = await loadSvg(new XMLSerializer().serializeToString(clone));
  }
  const { img, url: srcUrl } = loaded;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = POSTER_W;
    canvas.height = POSTER_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas 2d unavailable');
    ctx.drawImage(img, 0, 0, POSTER_W, POSTER_H);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('png encode failed');
    const outUrl = URL.createObjectURL(png);
    const a = document.createElement('a');
    a.href = outUrl;
    a.download = `${slug(ab.name)}-poster-1080x1350.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(outUrl), 4000);
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}
