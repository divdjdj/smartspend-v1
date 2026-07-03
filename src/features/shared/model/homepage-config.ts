import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// ─── Type Definitions ─────────────────────────────────────────────────────────

export interface IServiceCategory {
  title: string;
  tools: Types.ObjectId[];
}

export interface IHomepageConfig extends Document {
  orbitInner:   Types.ObjectId[];    // refs → ProductIcon
  orbitOuter:   Types.ObjectId[];    // refs → ProductIcon
  marqueeItems: Types.ObjectId[];    // refs → ProductIcon
  services:     IServiceCategory[];  // each category has a title + tool refs
  updatedAt:    Date;
}

export type IHomepageConfigModel = Model<IHomepageConfig>;

// ─── Sub-schema ───────────────────────────────────────────────────────────────

const ServiceCategorySchema = new Schema<IServiceCategory>(
  {
    title: { type: String, required: true, trim: true },
    tools: [{ type: Schema.Types.ObjectId, ref: 'ProductIcon' }],
  },
  { _id: true },
);

// ─── Main Schema ─────────────────────────────────────────────────────────────

const HomepageConfigSchema = new Schema<IHomepageConfig, IHomepageConfigModel>(
  {
    orbitInner:   [{ type: Schema.Types.ObjectId, ref: 'ProductIcon' }],
    orbitOuter:   [{ type: Schema.Types.ObjectId, ref: 'ProductIcon' }],
    marqueeItems: [{ type: Schema.Types.ObjectId, ref: 'ProductIcon' }],
    services:     [ServiceCategorySchema],
  },
  {
    timestamps: true,
    toJSON:  { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ─── Model Export (dev-safe hot-reload) ──────────────────────────────────────

if (process.env.NODE_ENV === 'development') {
  delete mongoose.models.HomepageConfig;
}

const HomepageConfig = (
  mongoose.models.HomepageConfig as IHomepageConfigModel
) || mongoose.model<IHomepageConfig, IHomepageConfigModel>('HomepageConfig', HomepageConfigSchema);

export default HomepageConfig;
