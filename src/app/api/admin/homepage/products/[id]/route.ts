export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
import { deleteIcon, uploadIcon, buildPublicId } from '@/lib/cloudinary';
import { revalidatePath } from 'next/cache';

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
    const { name, slug, color, category, domain, deleteIcon: shouldDeleteIcon } = body;

    await connectDB();

    const product = await ProductIcon.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (shouldDeleteIcon) {
      if (product.cloudinaryId) {
        await deleteIcon(product.cloudinaryId);
      }
      product.iconUrl = undefined;
      product.cloudinaryId = undefined;
      await product.save();

      revalidatePath('/');
      revalidatePath('/tools');

      return NextResponse.json({ success: true, product });
    }

    const update: Record<string, unknown> = {};
    if (name     !== undefined) update.name     = name.trim();
    if (slug     !== undefined) update.slug     = slug.trim().toLowerCase();
    if (color    !== undefined) update.color    = color.replace('#', '').trim();
    if (category !== undefined) update.category = category;
    if (domain   !== undefined) update.domain   = domain?.trim() || undefined;

    const updatedProduct = await ProductIcon.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true },
    ).lean();

    revalidatePath('/');
    revalidatePath('/tools');

    return NextResponse.json({ success: true, product: updatedProduct });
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

    revalidatePath('/');
    revalidatePath('/tools');

    return NextResponse.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    console.error('[Products DELETE]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── POST /api/admin/homepage/products/[id] ──────────────────────────────────
// Upload or replace the Cloudinary icon for a product.
export async function POST(req: Request, { params }: Params) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const product = await ProductIcon.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Parse multipart form
    const formData  = await req.formData();
    const file      = formData.get('icon') as File | null;
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No icon file provided.' }, { status: 400 });
    }

    // Build a deterministic public_id based on slug
    const publicId = buildPublicId(product.slug || product._id.toString());

    // Delete old Cloudinary asset if it differs from the new publicId
    if (product.cloudinaryId && product.cloudinaryId !== publicId) {
      await deleteIcon(product.cloudinaryId);
    }

    // Convert File → Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer      = Buffer.from(arrayBuffer);

    // Upload to Cloudinary
    const { secure_url, public_id } = await uploadIcon(buffer, publicId);

    // Persist to product
    product.iconUrl      = secure_url;
    product.cloudinaryId = public_id;
    await product.save();

    revalidatePath('/');
    revalidatePath('/tools');

    return NextResponse.json({ success: true, iconUrl: secure_url, cloudinaryId: public_id });
  } catch (err) {
    console.error('[Product Icon POST]', err);
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}
