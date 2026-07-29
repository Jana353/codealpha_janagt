import mongoose, { Schema } from 'mongoose';

const ReviewSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  images: [String],
  verifiedPurchase: { type: Boolean, default: false }
}, {
  timestamps: true
});

ReviewSchema.index({ productId: 1 });
ReviewSchema.index({ userId: 1 });
ReviewSchema.index({ productId: 1, userId: 1 }, { unique: true }); // limit to 1 review per user/product

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
