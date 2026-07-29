import mongoose, { Schema } from 'mongoose';

const VariantSchema = new Schema({
  sku: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0 },
  attributes: { type: Map, of: Schema.Types.Mixed }, // e.g. { Color: "Blue", Size: "M" }
  images: [String]
});

const ProductSchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  brand: { type: String, required: true },
  images: [String],
  variants: [VariantSchema],
  attributes: { type: Map, of: Schema.Types.Mixed }, // product-level global attributes
  tags: [String],
  ratingsAverage: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0 },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  vendorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Indexes for fast querying & search
ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ vendorId: 1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index(
  { name: 'text', brand: 'text', description: 'text', tags: 'text' },
  { weights: { name: 10, brand: 5, tags: 3, description: 1 } }
);

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
export { VariantSchema };
