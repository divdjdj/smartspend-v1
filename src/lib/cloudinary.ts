import { v2 as cloudinary } from 'cloudinary';

// Configure using existing env vars (preserving the typo "SECERT" from .env)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECERT,
});

export default cloudinary;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UploadResult {
  secure_url: string;
  public_id:  string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Upload a Buffer (or base64 string) to Cloudinary.
 * @param buffer  - File contents as Buffer
 * @param publicId - Desired public_id (e.g. "spentsmart/icons/chatgpt-plus")
 *                   Setting this allows overwrite of same asset cleanly.
 */
export async function uploadIcon(
  buffer: Buffer,
  publicId: string,
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id:           publicId,
        folder:              '', // public_id already contains the folder path
        overwrite:           true,
        invalidate:          true,
        resource_type:       'image',
        use_filename:        false,
        unique_filename:     false,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('Cloudinary upload failed'));
        } else {
          resolve({ secure_url: result.secure_url, public_id: result.public_id });
        }
      },
    );
    uploadStream.end(buffer);
  });
}

/**
 * Delete a Cloudinary asset by its public_id.
 * Silently ignores "not found" errors so deleting a non-existent asset is safe.
 */
export async function deleteIcon(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
  } catch (err) {
    // Log but don't throw — a missing asset should never block the caller
    console.warn(`[Cloudinary] Could not delete asset "${publicId}":`, err);
  }
}

/**
 * Build a canonical public_id for a product icon.
 * Example: buildPublicId("chatgpt-plus") → "spentsmart/icons/chatgpt-plus"
 */
export function buildPublicId(slug: string): string {
  const safe = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/--+/g, '-');
  return `spentsmart/icons/${safe}`;
}
