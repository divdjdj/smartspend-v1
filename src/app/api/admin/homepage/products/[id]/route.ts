export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
import { deleteIcon } from '@/lib/cloudinary';

type Params = { params: Promise<{ id: string }> };

// ─── PATCH /api/admin/homepage/products/[id] ──────────────────────────────────

export async function PATCH(req: Request, { params }: Params) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, slug, color, category, domain } = body;

    await connectDB();

    const update: Record<string, unknown> = {};
    if (name     !== undefined) update.name     = name.trim();
    if (slug     !== undefined) update.slug     = slug.trim().toLowerCase();
    if (color    !== undefined) update.color    = color.replace('#', '').trim();
    if (category !== undefined) update.category = category;
    if (domain   !== undefined) update.domain   = domain?.trim() || undefined;

    const product = await ProductIcon.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true },
    ).lean();

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error('[Products PATCH]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── DELETE /api/admin/homepage/products/[id] ─────────────────────────────────

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const product = await ProductIcon.findById(id).lean();
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Delete Cloudinary asset if present
    if (product.cloudinaryId) {
      await deleteIcon(product.cloudinaryId);
    }

    await ProductIcon.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    console.error('[Products DELETE]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
