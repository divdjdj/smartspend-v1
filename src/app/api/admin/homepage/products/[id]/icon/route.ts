export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
import { uploadIcon, deleteIcon, buildPublicId } from '@/lib/cloudinary';

type Params = { params: Promise<{ id: string }> };

// ─── POST /api/admin/homepage/products/[id]/icon ──────────────────────────────
// Upload or replace the Cloudinary icon for a product.
// Accepts multipart/form-data with a single "icon" file field.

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

    // Build a deterministic public_id based on slug so overwriting is clean
    const publicId = buildPublicId(product.slug || product._id.toString());

    // Delete old Cloudinary asset if it exists and differs from the new publicId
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

    return NextResponse.json({ success: true, iconUrl: secure_url, cloudinaryId: public_id });
  } catch (err) {
    console.error('[Product Icon POST]', err);
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}

// ─── DELETE /api/admin/homepage/products/[id]/icon ────────────────────────────
// Remove a product's Cloudinary icon and clear the iconUrl field.

export async function DELETE(_req: Request, { params }: Params) {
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

    if (product.cloudinaryId) {
      await deleteIcon(product.cloudinaryId);
      product.iconUrl      = undefined;
      product.cloudinaryId = undefined;
      await product.save();
    }

    return NextResponse.json({ success: true, message: 'Icon removed.' });
  } catch (err) {
    console.error('[Product Icon DELETE]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
