import mongoose, { Schema } from 'mongoose';

const CouponSchema = new Schema({
  code: { 
    type: String, 
    required: true, 
    unique: true, 
    uppercase: true,
    trim: true 
  },
  type: { 
    type: String, 
    enum: ['percentage', 'flat', 'bogo'], 
    required: true 
  },
  value: { type: Number, required: true }, // e.g. 15 for 15% off, or 10 for $10 off
  minCartValue: { type: Number, default: 0 },
  categoryRestrictions: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
  isActive: { type: Boolean, default: true },
  expiryDate: { type: Date, required: true },
  usageLimit: { type: Number, default: null }, // Null means unlimited uses
  usageCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

export default mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);
