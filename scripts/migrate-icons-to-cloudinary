/**
 * migrate-icons-to-cloudinary.ts
 *
 * One-time script to upload all existing logo assets from src/assets/logos/
 * to Cloudinary under the spentsmart/icons/ folder.
 *
 * Usage:
 *   npx tsx scripts/migrate-icons-to-cloudinary.ts
 *   npx tsx scripts/migrate-icons-to-cloudinary.ts --dry-run   (preview without uploading)
 *
 * After running, all ProductIcon documents whose slug matches an asset filename
 * will have their iconUrl and cloudinaryId updated.
 *
 * Prerequisites:
 *   - CLOUDINARY_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECERT in .env
 *   - MONGODB_URI and MONGODB_DB_NAME in .env
 *   - npm install dotenv mongoose cloudinary tsx (dev deps)
 */

import * as path   from 'path';
import * as fs     from 'fs';
import * as dotenv from 'dotenv';

// Load environment variables from .env in project root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { v2 as cloudinary } from 'cloudinary';
import mongoose              from 'mongoose';
import dns                   from 'dns';

const DRY_RUN = process.argv.includes('--dry-run');
const LOGOS_DIR = path.resolve(process.cwd(), 'src', 'assets', 'logos');
const BATCH_SIZE = 5;

// ── Cloudinary config ─────────────────────────────────────────────────────────

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECERT,
});

// ── MongoDB ───────────────────────────────────────────────────────────────────

const ProductIconSchema = new mongoose.Schema({
  name:          String,
  slug:          String,
  color:         String,
  category:      String,
  domain:        String,
  iconUrl:       String,
  cloudinaryId:  String,
}, { timestamps: true });

const ProductIcon = mongoose.models.ProductIcon || mongoose.model('ProductIcon', ProductIconSchema);

async function connectDB() {
  if (process.env.NODE_ENV !== 'production') {
    try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch {}
  }
  const uri = process.env.MONGODB_URI!;
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB_NAME });
  console.log('✅ MongoDB connected');
}

// ── Upload helper ─────────────────────────────────────────────────────────────

function buildPublicId(slug: string): string {
  const safe = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/--+/g, '-');
  return `spentsmart/icons/${safe}`;
}

async function uploadToCloudinary(filePath: string, publicId: string): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(filePath, {
      public_id:       publicId,
      overwrite:       true,
      invalidate:      true,
      resource_type:   'image',
      use_filename:    false,
      unique_filename: false,
    }, (err, result) => {
      if (err || !result) reject(err ?? new Error('Upload failed'));
      else resolve({ secure_url: result.secure_url, public_id: result.public_id });
    });
  });
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🚀 SpendSmart — Cloudinary Icon Migration`);
  console.log(`   Mode: ${DRY_RUN ? '🔍 DRY RUN (no changes)' : '⬆️  LIVE UPLOAD'}`);
  console.log(`   Assets dir: ${LOGOS_DIR}\n`);

  if (!fs.existsSync(LOGOS_DIR)) {
    console.error(`❌ Assets dir not found: ${LOGOS_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(LOGOS_DIR).filter((f) => /\.(png|svg|jpg|jpeg|webp|gif)$/i.test(f));
  console.log(`📦 Found ${files.length} asset files\n`);

  await connectDB();

  // Load all products indexed by slug for fast lookup
  const allProducts = await ProductIcon.find().lean();
  const bySlug = new Map<string, typeof allProducts[0]>();
  for (const p of allProducts) {
    bySlug.set((p as { slug?: string }).slug?.toLowerCase() || '', p);
  }

  const stats = { uploaded: 0, skipped: 0, errors: 0 };
  const results: { file: string; status: string; reason?: string; url?: string }[] = [];

  // Process in batches
  for (let i = 0; i < files.length; i += BATCH_SIZE) {
    const batch = files.slice(i, i + BATCH_SIZE);

    await Promise.all(batch.map(async (filename) => {
      const stem = filename.replace(/\.[^/.]+$/, '').toLowerCase(); // e.g. "adobe-cc"
      const filePath = path.join(LOGOS_DIR, filename);

      // Find matching product: try exact slug, then slug without dashes, then strip common prefixes/suffixes
      let product = bySlug.get(stem) || bySlug.get(stem.replace(/-/g, '')) || null;
      
      if (!product) {
        const cleanedStem = stem.replace(/^marquee-/, '').replace(/-icon$/, '').replace(/-logo$/, '');
        product = bySlug.get(cleanedStem) || bySlug.get(cleanedStem.replace(/-/g, '')) || null;
      }

      if (!product) {
        results.push({ file: filename, status: 'skipped', reason: `No ProductIcon with slug "${stem}"` });
        stats.skipped++;
        return;
      }

      const publicId = buildPublicId(String((product as { slug?: string }).slug || stem));

      if (DRY_RUN) {
        results.push({ file: filename, status: 'would upload', reason: `→ ${publicId}` });
        stats.uploaded++;
        return;
      }

      try {
        const { secure_url: secureUrl, public_id: cloudinaryPubId } = await uploadToCloudinary(filePath, publicId);

        await ProductIcon.findByIdAndUpdate((product as { _id: string; slug?: string })._id, {
          $set: { iconUrl: secureUrl, cloudinaryId: cloudinaryPubId },
        });

        results.push({ file: filename, status: 'uploaded', url: secureUrl });
        stats.uploaded++;
      } catch (err) {
        results.push({ file: filename, status: 'error', reason: String(err) });
        stats.errors++;
      }
    }));

    process.stdout.write(`\r  Progress: ${Math.min(i + BATCH_SIZE, files.length)}/${files.length}`);
  }

  console.log('\n');

  // Print results table
  for (const r of results) {
    const icon = r.status === 'uploaded' || r.status === 'would upload' ? '✓' : r.status === 'skipped' ? '⊘' : '✗';
    console.log(`  ${icon} ${r.file.padEnd(45)} ${r.status}  ${r.reason || r.url || ''}`);
  }

  console.log('\n─────────────────────────────────────────────');
  console.log(`  Total files:  ${files.length}`);
  console.log(`  ✓ Uploaded:   ${stats.uploaded}`);
  console.log(`  ⊘ Skipped:    ${stats.skipped}`);
  console.log(`  ✗ Errors:     ${stats.errors}`);
  console.log('─────────────────────────────────────────────\n');

  if (!DRY_RUN) {
    console.log('✅ Migration complete! All matching products updated with Cloudinary icons.');
  } else {
    console.log('ℹ️  Dry run complete. Run without --dry-run to apply changes.');
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
