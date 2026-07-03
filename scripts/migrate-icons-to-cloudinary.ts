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

  // Load all products
  const allProducts = await ProductIcon.find().lean();

  const stats = { uploaded: 0, skipped: 0, errors: 0 };
  const results: { file: string; status: string; reason?: string; url?: string }[] = [];

  // Manual mapping from filename stem to product rules (slug or name)
  const MANUAL_MAPPINGS: Record<string, { slug?: string; name?: string }[]> = {
    'adobe-cc': [{ slug: 'adobecreativecloud' }, { name: 'Adobe CC' }, { name: 'Adobe Creative Cloud' }],
    'canva-pro': [{ slug: 'canva' }, { name: 'Canva Pro' }],
    'canva-business': [{ name: 'Canva Business' }, { name: 'Canva Business + Leonardo AI' }],
    'chatgpt-plus': [{ name: 'ChatGPT Plus' }, { slug: 'openai' }],
    'chatgpt-pro': [{ name: 'ChatGPT Pro' }],
    'chatgpt': [{ name: 'ChatGPT Plus' }],
    'claude-pro': [{ name: 'Claude Pro' }, { name: 'Claude AI' }, { slug: 'anthropic' }],
    'claude': [{ name: 'Claude Credits' }, { name: 'Claude AI' }, { slug: 'anthropic' }],
    'cursor-pro': [{ name: 'Cursor Pro' }, { slug: 'cursor' }],
    'gemini-pro': [{ name: 'Gemini Pro' }, { name: 'Google Gemini' }, { slug: 'googlegemini' }],
    'gemini-icon': [{ name: 'Gemini Pro' }, { name: 'Google Gemini' }, { slug: 'googlegemini' }],
    'gemini': [{ name: 'Gemini Pro' }, { name: 'Google Gemini' }, { slug: 'googlegemini' }],
    'github-copilot': [{ name: 'GitHub Copilot' }, { slug: 'github' }],
    'githubcopilot': [{ name: 'GitHub Copilot' }, { slug: 'github' }],
    'linkedin-premium': [{ name: 'LinkedIn Premium' }, { slug: 'linkedin' }],
    'lovable-pro': [{ name: 'Lovable Pro' }, { name: 'Lovable Pro / Lite' }, { name: 'Lovable Credits' }, { slug: 'lovable' }],
    'ms-office': [{ name: 'Microsoft Office' }, { slug: 'microsoftoffice' }],
    'notion-business': [{ name: 'Notion Business' }, { name: 'Notion Business + AI' }, { name: 'Notion Business +AI' }, { slug: 'notion' }],
    'supabase-pro': [{ name: 'Supabase Pro' }, { slug: 'supabase' }],
    'whisper-flow': [{ name: 'Wispr Flow' }, { slug: 'wispr' }],
    'gamma-pro': [{ name: 'Gamma Pro' }, { name: 'Gamma' }, { slug: 'gamma' }],
    'apify-credits': [{ name: 'Apify Credits' }, { slug: 'apify' }],
    'aws-credits': [{ name: 'AWS Credits' }, { slug: 'amazonwebservices' }],
    'elements': [{ name: 'Envato' }, { name: 'Envato Elements' }, { slug: 'envato' }],
  };

  const getMatchesForStem = (s: string) => {
    const list: typeof allProducts = [];
    const manual = MANUAL_MAPPINGS[s];
    
    // 1. Check manual mappings
    if (manual) {
      for (const rule of manual) {
        for (const p of allProducts) {
          if (rule.name && p.name?.toLowerCase() === rule.name.toLowerCase()) {
            if (!list.some(x => String(x._id) === String(p._id))) list.push(p);
          } else if (rule.slug && p.slug?.toLowerCase() === rule.slug.toLowerCase()) {
            if (!list.some(x => String(x._id) === String(p._id))) list.push(p);
          }
        }
      }
    }
    
    // 2. Fallback to normal lookups
    if (list.length === 0) {
      for (const p of allProducts) {
        const slug = p.slug?.toLowerCase() || '';
        const name = p.name?.toLowerCase() || '';
        if (slug === s || slug === s.replace(/-/g, '') || name === s.replace(/-/g, ' ')) {
          if (!list.some(x => String(x._id) === String(p._id))) list.push(p);
        }
      }
    }
    return list;
  };

  // Process in batches
  for (let i = 0; i < files.length; i += BATCH_SIZE) {
    const batch = files.slice(i, i + BATCH_SIZE);

    await Promise.all(batch.map(async (filename) => {
      const stem = filename.replace(/\.[^/.]+$/, '').toLowerCase(); // e.g. "adobe-cc"
      const filePath = path.join(LOGOS_DIR, filename);

      let matches = getMatchesForStem(stem);
      
      if (matches.length === 0) {
        const cleanedStem = stem.replace(/^marquee-/, '').replace(/-icon$/, '').replace(/-logo$/, '');
        matches = getMatchesForStem(cleanedStem);
      }

      if (matches.length === 0) {
        results.push({ file: filename, status: 'skipped', reason: `No ProductIcon with slug/name matching "${stem}"` });
        stats.skipped++;
        return;
      }

      // Use the slug from the first matching product for the Cloudinary public_id path,
      // fallback to the filename stem if not found.
      const publicId = buildPublicId(String(matches[0].slug || stem));

      if (DRY_RUN) {
        results.push({ file: filename, status: 'would upload', reason: `→ ${publicId} (updates ${matches.length} products)` });
        stats.uploaded++;
        return;
      }

      try {
        const { secure_url: secureUrl, public_id: cloudinaryPubId } = await uploadToCloudinary(filePath, publicId);

        // Update all matching products
        for (const product of matches) {
          await ProductIcon.findByIdAndUpdate(product._id, {
            $set: { iconUrl: secureUrl, cloudinaryId: cloudinaryPubId },
          });
        }

        results.push({ file: filename, status: 'uploaded', url: `${secureUrl} (updated ${matches.length} products)` });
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
