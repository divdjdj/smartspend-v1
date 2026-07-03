/**
 * Server-side helper for fetching homepage content from MongoDB.
 * Used by the homepage page.tsx (SSR + ISR) and the admin config API.
 *
 * On first call when no config exists, auto-seeds the ProductIcon collection
 * from the static tools.ts data so the admin panel is pre-populated.
 */

import connectDB from '@/lib/mongodb';
import ProductIcon, { IProductIcon } from '@/features/shared/model/product-icon';
import HomepageConfig from '@/features/shared/model/homepage-config';
import { ALL_TOOLS, ORBIT_INNER, ORBIT_OUTER, MARQUEE_TOOLS, TOP_DEMAND_CATEGORIES } from '@/data/tools';
import { ResolvedProduct } from '@/data/icon-registry';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface HomepageData {
  orbitInner:   ResolvedProduct[];
  orbitOuter:   ResolvedProduct[];
  marqueeItems: ResolvedProduct[];
  services:     { title: string; tools: ResolvedProduct[] }[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function docToResolved(doc: IProductIcon): ResolvedProduct {
  return {
    _id:          doc._id.toString(),
    name:         doc.name,
    slug:         doc.slug,
    color:        doc.color,
    category:     doc.category,
    domain:       doc.domain,
    iconUrl:      doc.iconUrl,
    cloudinaryId: doc.cloudinaryId,
  };
}

// ─── Auto-seed from static data ───────────────────────────────────────────────

/**
 * Seeds the ProductIcon collection from static tools.ts if the collection is empty.
 * Returns the seeded documents.
 */
export async function seedProductsIfEmpty(): Promise<void> {
  await connectDB();
  const count = await ProductIcon.countDocuments();
  if (count > 0) return;

  const seen = new Set<string>();
  const docs = ALL_TOOLS
    .filter((t) => {
      const key = `${t.name}-${t.category}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((t) => ({
      name:     t.name,
      slug:     t.slug || '',
      color:    t.color || '000000',
      category: t.category,
      domain:   t.domain,
    }));

  await ProductIcon.insertMany(docs, { ordered: false });
  console.log(`[Homepage] Seeded ${docs.length} products into ProductIcon collection.`);
}

// ─── Fetch and populate config ────────────────────────────────────────────────

/**
 * Fetches the homepage config from MongoDB, auto-seeding products if needed.
 * Returns null if no config has been saved yet (caller falls back to static data).
 */
export async function getHomepageData(): Promise<HomepageData | null> {
  try {
    await connectDB();
    await seedProductsIfEmpty();

    const config = await HomepageConfig.findOne()
      .populate('orbitInner')
      .populate('orbitOuter')
      .populate('marqueeItems')
      .populate('services.tools')
      .lean();

    if (!config) return null;

    const toArr = (docs: unknown[]): ResolvedProduct[] =>
      (docs || []).map((d) => docToResolved(d as IProductIcon));

    return {
      orbitInner:   toArr(config.orbitInner as unknown[]),
      orbitOuter:   toArr(config.orbitOuter as unknown[]),
      marqueeItems: toArr(config.marqueeItems as unknown[]),
      services:     (config.services || []).map((s) => ({
        title: s.title,
        tools: toArr(s.tools as unknown[]),
      })),
    };
  } catch (err) {
    console.error('[Homepage] Failed to fetch homepage data:', err);
    return null;
  }
}

// ─── Static fallback builders ─────────────────────────────────────────────────
// These build ResolvedProduct arrays from the existing static tools.ts data,
// used when no DB config exists yet.

export function buildStaticOrbitInner(): ResolvedProduct[] {
  return ORBIT_INNER.map((t, i) => ({
    _id:      `static-inner-${i}`,
    name:     t.name,
    slug:     t.slug,
    color:    t.color || '000000',
    category: t.category,
    domain:   t.domain,
  }));
}

export function buildStaticOrbitOuter(): ResolvedProduct[] {
  return ORBIT_OUTER.map((t, i) => ({
    _id:      `static-outer-${i}`,
    name:     t.name,
    slug:     t.slug,
    color:    t.color || '000000',
    category: t.category,
    domain:   t.domain,
  }));
}

export function buildStaticMarqueeItems(): ResolvedProduct[] {
  return MARQUEE_TOOLS.map((t, i) => ({
    _id:      `static-marquee-${i}`,
    name:     t.name,
    slug:     t.slug,
    color:    t.color || '000000',
    category: t.category,
    domain:   t.domain,
  }));
}

export function buildStaticServices(): { title: string; tools: ResolvedProduct[] }[] {
  return TOP_DEMAND_CATEGORIES.map((cat) => ({
    title: cat.title,
    tools: cat.tools.map((t, i) => ({
      _id:      `static-svc-${cat.title}-${i}`,
      name:     t.name,
      slug:     t.slug,
      color:    t.color || '000000',
      category: t.category,
      domain:   t.domain,
    })),
  }));
}
