export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
import { uploadIcon, deleteIcon, buildPublicId } from '@/lib/cloudinary';
import { revalidatePath } from 'next/cache';

const BATCH_SIZE = 5; // parallel Cloudinary uploads per batch

// ─── POST /api/admin/homepage/products/bulk-upload ────────────────────────────
// Accepts multipart/form-data with multiple "icons" file fields.
// Each file is matched to an existing ProductIcon by filename stem (e.g. adobe-cc.png → slug "adobe-cc").
// Returns a summary of matches, uploads, and skips.

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const formData = await req.formData();
    const files    = formData.getAll('icons') as File[];

    if (!files.length) {
      return NextResponse.json({ error: 'No files provided.' }, { status: 400 });
    }

    const results: { file: string; status: 'uploaded' | 'skipped' | 'error'; iconUrl?: string; reason?: string }[] = [];

    // Process in batches to avoid overwhelming Cloudinary
    for (let i = 0; i < files.length; i += BATCH_SIZE) {
      const batch = files.slice(i, i + BATCH_SIZE);

      await Promise.all(
        batch.map(async (file) => {
          const stem = file.name.replace(/\.[^/.]+$/, '').toLowerCase(); // e.g. "adobe-cc"

          try {
            // Try to match by slug or name-derived key
            const product = await ProductIcon.findOne({
              $or: [
                { slug: stem },
                { slug: stem.replace(/-/g, '') },
                // Allow partial matches (e.g. "marquee-adobe-cc" → not matched, only exact)
              ],
            });

            if (!product) {
              results.push({ file: file.name, status: 'skipped', reason: `No product found with slug "${stem}"` });
              return;
            }

            const publicId = buildPublicId(product.slug || stem);

            // Delete old icon if exists
            if (product.cloudinaryId && product.cloudinaryId !== publicId) {
              await deleteIcon(product.cloudinaryId);
            }

            const buffer               = Buffer.from(await file.arrayBuffer());
            const { secure_url, public_id } = await uploadIcon(buffer, publicId);

            product.iconUrl      = secure_url;
            product.cloudinaryId = public_id;
            await product.save();

            results.push({ file: file.name, status: 'uploaded', iconUrl: secure_url });
          } catch (err) {
            console.error(`[Bulk Upload] Failed for ${file.name}:`, err);
            results.push({ file: file.name, status: 'error', reason: String(err) });
          }
        }),
      );
    }

    const uploaded = results.filter((r) => r.status === 'uploaded').length;
    const skipped  = results.filter((r) => r.status === 'skipped').length;
    const errors   = results.filter((r) => r.status === 'error').length;

    revalidatePath('/');
    revalidatePath('/tools');

    return NextResponse.json({
      success: true,
      summary: { total: files.length, uploaded, skipped, errors },
      results,
    });
  } catch (err) {
    console.error('[Bulk Upload POST]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
