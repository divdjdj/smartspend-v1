export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
import { seedProductsIfEmpty } from '@/lib/homepage-data';
import { revalidatePath } from 'next/cache';

// ─── GET /api/admin/homepage/products ─────────────────────────────────────────
// Returns paginated list of products with optional search + category filter.
// Also auto-seeds from static tools.ts on first call.

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    await seedProductsIfEmpty();

    const { searchParams } = new URL(req.url);
    const search   = searchParams.get('search')   || '';
    const category = searchParams.get('category') || '';
    const page     = Math.max(1, parseInt(searchParams.get('page')  || '1',  10));
    const limit    = Math.max(1, parseInt(searchParams.get('limit') || '50', 10));
    const skip     = (page - 1) * limit;

    const query: Record<string, unknown> = {};
    if (category) query.category = category;
    if (search) {
      const re = new RegExp(search.trim(), 'i');
      query.$or = [{ name: re }, { slug: re }];
    }

    const [products, total] = await Promise.all([
      ProductIcon.find(query).sort({ order: 1, name: 1 }).skip(skip).limit(limit).lean(),
      ProductIcon.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      products,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('[Products GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── POST /api/admin/homepage/products ────────────────────────────────────────
// Create a new product in the library.

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, slug, color, category, domain } = body;

    if (!name || !slug || !category) {
      return NextResponse.json({ error: 'name, slug, and category are required.' }, { status: 400 });
    }

    await connectDB();

    const product = await ProductIcon.create({
      name:     name.trim(),
      slug:     slug.trim().toLowerCase(),
      color:    (color || '000000').replace('#', '').trim(),
      category,
      domain:   domain?.trim() || undefined,
    });

    revalidatePath('/');
    revalidatePath('/tools');

    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error('[Products POST]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
