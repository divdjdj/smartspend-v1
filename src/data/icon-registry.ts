/**
 * Central icon resolution registry.
 *
 * Priority chain for resolving a product icon:
 *  1. product.iconUrl       — Cloudinary CDN (admin-uploaded)
 *  2. LOGOS[slug]           — static logo-map.ts (existing bundled assets)
 *  3. SVG override function — inline SVGs for Coursera, NordVPN, GitHub, Perplexity, Gemini
 *  4. simpleicons URL       — cdn.simpleicons.org/slug/color
 *  5. Google favicon        — www.google.com/s2/favicons?domain=...
 *
 * All homepage components should import from here — never resolve icons inline.
 */

import { LOGOS } from '@/data/logo-map';
import { StaticImageData } from 'next/image';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ResolvedProduct {
  _id:          string;
  name:         string;
  slug:         string;
  color:        string;
  category:     string;
  domain?:      string;
  iconUrl?:     string;   // Cloudinary URL (if uploaded)
  cloudinaryId?: string;
}

export type ResolvedIconSrc = string | StaticImageData | undefined;

// ─── SVG Override IDs ────────────────────────────────────────────────────────
// These tools have custom inline SVG rendering — matched by slug keyword

const SVG_OVERRIDE_SLUGS = ['coursera', 'nordvpn', 'perplexity', 'googlegemini', 'github'];

export function hasSvgOverride(slug: string, name: string): boolean {
  const n = name.toLowerCase();
  const s = slug.toLowerCase();
  return (
    n.includes('coursera') ||
    n.includes('nordvpn') ||
    n.includes('nord vpn') ||
    n.includes('perplexity') ||
    n.includes('gemini') ||
    n.includes('copilot') ||
    n.includes('github') ||
    SVG_OVERRIDE_SLUGS.some((k) => s.includes(k))
  );
}

// ─── Main resolver ────────────────────────────────────────────────────────────

export function resolveIconSrc(product: ResolvedProduct): ResolvedIconSrc {
  // 1. Cloudinary URL (admin-uploaded)
  if (product.iconUrl) {
    return product.iconUrl;
  }

  // 2. Static logo-map lookup — try multiple key patterns
  const logoMapKey = slugToLogoMapKey(product.slug, product.name, product.category);
  if (logoMapKey && LOGOS[logoMapKey]) {
    return LOGOS[logoMapKey] as StaticImageData;
  }

  // 3. SVG overrides handled separately in components (hasSvgOverride flag)
  // Return undefined here so components know to render the inline SVG
  if (hasSvgOverride(product.slug, product.name)) {
    return undefined;
  }

  // 4. Simpleicons CDN
  if (product.slug) {
    return `https://cdn.simpleicons.org/${product.slug}/${product.color ?? '000000'}`;
  }

  // 5. Google favicon fallback
  if (product.domain) {
    return `https://www.google.com/s2/favicons?domain=${product.domain}&sz=128`;
  }

  return undefined;
}

/**
 * Maps a product slug + name to a logo-map.ts key.
 * Tries the exact slug, then common patterns used in logo-map.ts.
 */
function slugToLogoMapKey(slug: string, name: string, category: string): string | null {
  const candidates: string[] = [];

  // Direct slug
  candidates.push(slug);

  // Name-based normalised key (e.g. "ChatGPT Plus" → "chatgpt-plus")
  const nameKey = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  candidates.push(nameKey);

  // Category-prefixed marquee key
  candidates.push(`marquee-${nameKey}`);

  // Common aliases from logo-map.ts
  const ALIASES: Record<string, string> = {
    chatgpt:   'chatgpt-plus',
    openai:    'chatgpt-plus',
    anthropic: 'claude-pro',
    googlegemini: 'gemini-pro',
    elevenlabs: 'eleven-labs',
    microsoftoffice: 'ms-office',
    adobecreativecloud: 'adobe-cc',
    envato: 'elements',
    wispr: 'whisper-flow',
    whispr: 'whisper-flow',
  };
  if (ALIASES[slug]) candidates.push(ALIASES[slug]);

  // Credits suffix
  if (category === 'Credits') {
    candidates.push(`${nameKey}`);
    candidates.push(`marquee-${slug}-credits`);
  }

  for (const key of candidates) {
    if (LOGOS[key]) return key;
  }

  return null;
}

/**
 * Build a plain icon URL string (for use in <img src=...> outside next/image).
 */
export function resolveIconUrl(product: ResolvedProduct): string | undefined {
  const src = resolveIconSrc(product);
  if (!src) return undefined;
  if (typeof src === 'string') return src;
  if (typeof src === 'object' && 'src' in src) return src.src;
  return undefined;
}
