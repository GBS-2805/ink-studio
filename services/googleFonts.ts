/**
 * Google Fonts loader for the studio's type controls.
 * Reconstructed service module: loads any Google Font on demand and builds
 * CSS font stacks that fall back to the app's base stacks.
 */

export interface CuratedGoogleFont {
  family: string;
  /** Tailwind/text utility weight used to preview the tile, informational. */
  note: string;
}

/** The curated carousel shown in the inspector's Google Fonts section. */
export const CURATED_GOOGLE_FONTS: CuratedGoogleFont[] = [
  { family: 'Plus Jakarta Sans', note: 'app default' },
  { family: 'DM Sans', note: 'neutral' },
  { family: 'Fraunces', note: 'display serif' },
  { family: 'Oswald', note: 'condensed' },
  { family: 'JetBrains Mono', note: 'mono' },
];

const FALLBACK_STACKS: Record<string, string> = {
  sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
};

const loadedFamilies = new Set<string>();

/** Google Fonts CSS2 request for one family with the weights the app uses. */
function fontRequestUrl(family: string): string {
  const q = family.trim().replace(/\s+/g, '+');
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(q).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap`;
}

/**
 * Injects the stylesheet for `family` (once) and returns the family name,
 * so callers can assign the returned value straight to a node's fontFamily.
 */
export function ensureGoogleFontLoaded(family: string): string {
  const clean = (family || '').trim();
  if (!clean) return 'Plus Jakarta Sans';
  const key = clean.toLowerCase();
  if (!loadedFamilies.has(key)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fontRequestUrl(clean);
    document.head.appendChild(link);
    loadedFamilies.add(key);
  }
  return clean;
}

/**
 * CSS font-family stack for a loaded family. `kind` picks the base stack the
 * request should fall back to when the family is not (yet) loaded.
 */
export function getFontCssStack(
  family: string | undefined,
  kind: 'sans' | 'mono' = 'sans'
): string {
  const base = FALLBACK_STACKS[kind] || FALLBACK_STACKS.sans;
  const clean = (family || '').trim();
  if (!clean) return base;
  return `'${clean.replace(/'/g, "\\'")}', ${base}`;
}
