export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import HomepageConfig from '@/features/shared/model/homepage-config';
import { getHomepageData } from '@/lib/homepage-data';
import ProductIcon, { IProductIcon } from '@/features/shared/model/product-icon';
import { ResolvedProduct } from '@/data/icon-registry';
import { revalidatePath } from 'next/cache';

// ─── GET /api/admin/homepage/config ───────────────────────────────────────────
// Returns the full populated homepage config.

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await getHomepageData();
    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('[Config GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── PUT /api/admin/homepage/config ───────────────────────────────────────────
// Full upsert of homepage section assignments.
// Body: { orbitInner: string[], orbitOuter: string[], marqueeItems: string[], services: { title, tools: string[] }[] }

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    await connectDB();

    if (body.action === 'reset') {
      const ProductIcon = (await import('@/features/shared/model/product-icon')).default;
      const { ORBIT_INNER, ORBIT_OUTER, MARQUEE_TOOLS, TOP_DEMAND_CATEGORIES } = await import('@/data/tools');

      const allProducts = await ProductIcon.find().lean();
      const nameToIdMap = new Map(allProducts.map((p) => [p.name.toLowerCase(), p._id.toString()]));

      const getIds = (list: { name: string; slug?: string }[]) =>
        list
          .map((item) => {
            if (item.slug) {
              const bySlug = allProducts.find(p => p.slug?.toLowerCase() === item.slug?.toLowerCase());
              if (bySlug) return bySlug._id.toString();
            }
            return nameToIdMap.get(item.name.toLowerCase());
          })
          .filter((id): id is string => !!id);

      const defaultOrbitInner = getIds(ORBIT_INNER);
      const defaultOrbitOuter = getIds(ORBIT_OUTER);
      const defaultMarquee = getIds(MARQUEE_TOOLS);
      const defaultServices = TOP_DEMAND_CATEGORIES.map((cat) => ({
        title: cat.title,
        tools: getIds(cat.tools),
      }));

      await HomepageConfig.findOneAndUpdate(
        {},
        {
          $set: {
            orbitInner: defaultOrbitInner,
            orbitOuter: defaultOrbitOuter,
            marqueeItems: defaultMarquee,
            services: defaultServices,
          },
        },
        { upsert: true, new: true, runValidators: true }
      );

      // Now fetch and populate to return resolved items to front-end
      const populatedConfig = await HomepageConfig.findOne()
        .populate('orbitInner')
        .populate('orbitOuter')
        .populate('marqueeItems')
        .populate('services.tools')
        .lean();

      // Convert populated config to ResolvedProduct format
      const docToResolved = (doc: IProductIcon): ResolvedProduct => ({
        _id:          doc._id.toString(),
        name:         doc.name,
        slug:         doc.slug,
        color:        doc.color,
        category:     doc.category,
        domain:       doc.domain,
        iconUrl:      doc.iconUrl,
        cloudinaryId: doc.cloudinaryId,
      });

      const toArr = (docs: unknown[]): ResolvedProduct[] =>
        (docs as IProductIcon[] || []).map((d) => docToResolved(d));

      const responseData = {
        orbitInner:   toArr((populatedConfig?.orbitInner || []) as unknown[]),
        orbitOuter:   toArr((populatedConfig?.orbitOuter || []) as unknown[]),
        marqueeItems: toArr((populatedConfig?.marqueeItems || []) as unknown[]),
        services:     ((populatedConfig?.services as unknown[]) || []).map((s) => {
          const service = s as { title: string; tools: unknown[] };
          return {
            title: service.title,
            tools: toArr(service.tools || []),
          };
        }),
      };

      revalidatePath('/');
      revalidatePath('/tools');

      return NextResponse.json({ success: true, data: responseData });
    }

    const { orbitInner, orbitOuter, marqueeItems, services, productsOrder } = body;

    if (Array.isArray(productsOrder)) {
      const bulkOps = productsOrder.map((id, index) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { order: index } },
        },
      }));
      if (bulkOps.length > 0) {
        await ProductIcon.bulkWrite(bulkOps);
      }
    }

    const config = await HomepageConfig.findOneAndUpdate(
      {},
      {
        $set: {
          orbitInner:   orbitInner   || [],
          orbitOuter:   orbitOuter   || [],
          marqueeItems: marqueeItems || [],
          services:     (services || []).map((s: { title: string; tools: string[] }) => ({
            title: s.title,
            tools: s.tools || [],
          })),
        },
      },
      { upsert: true, new: true, runValidators: true },
    );

    revalidatePath('/');
    revalidatePath('/tools');

    return NextResponse.json({ success: true, config });
  } catch (err) {
    console.error('[Config PUT]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
