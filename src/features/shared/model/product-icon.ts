import mongoose, { Schema, Document, Model } from 'mongoose';

// ─── Type Definitions ─────────────────────────────────────────────────────────

export type ProductCategory =
  | 'AI'
  | 'Professional'
  | 'Creative'
  | 'Developer'
  | 'Productivity'
  | 'Marketing'
  | 'Credits'
  | 'Product/Marketing'
  | 'Business/Operations'
  | 'OTT';

export interface IProductIcon extends Document {
  name:          string;
  slug:          string;   // simpleicons slug or custom
  color:         string;   // brand hex without #
  category:      ProductCategory;
  domain?:       string;   // for favicon fallback
  iconUrl?:      string;   // Cloudinary secure_url
  cloudinaryId?: string;   // Cloudinary public_id (for deletion)
  order?:        number;
  createdAt:     Date;
  updatedAt:     Date;
}

export type IProductIconModel = Model<IProductIcon>;

// ─── Schema ───────────────────────────────────────────────────────────────────

const ProductIconSchema = new Schema<IProductIcon, IProductIconModel>(
  {
    name:          { type: String, required: true, trim: true },
    slug:          { type: String, required: true, trim: true },
    color:         { type: String, required: true, trim: true, default: '000000' },
    category: {
      type: String,
      required: true,
      enum: ['AI', 'Professional', 'Creative', 'Developer', 'Productivity', 'Marketing', 'Credits', 'Product/Marketing', 'Business/Operations', 'OTT'],
    },
    domain:        { type: String, trim: true },
    iconUrl:       { type: String, trim: true },
    cloudinaryId:  { type: String, trim: true },
    order:         { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON:  { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Unique compound index: same slug+category = same product
ProductIconSchema.index({ slug: 1, category: 1 }, { unique: false });
// For fast search by name
ProductIconSchema.index({ name: 1 });

// ─── Model Export (dev-safe hot-reload) ──────────────────────────────────────

if (process.env.NODE_ENV === 'development') {
  delete mongoose.models.ProductIcon;
}

const ProductIcon = (
  mongoose.models.ProductIcon as IProductIconModel
) || mongoose.model<IProductIcon, IProductIconModel>('ProductIcon', ProductIconSchema);

export default ProductIcon;
