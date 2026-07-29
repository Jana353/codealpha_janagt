import mongoose, { Schema } from 'mongoose';

const ShippingZoneSchema = new Schema({
  name: { type: String, required: true },
  zipCodes: [String], // zip codes or wildcards, e.g. "90*" or "*"
  shippingFee: { type: Number, required: true, default: 0 }
});

const SiteConfigSchema = new Schema({
  key: { type: String, default: 'global_config', unique: true },
  siteName: { type: String, default: 'AuraShop' },
  logo: { type: String, default: '' },
  currency: { type: String, default: 'USD' },
  taxRate: { type: Number, default: 0 }, // e.g. 8 for 8% tax
  shippingZones: [ShippingZoneSchema],
  stripePublicKey: { type: String, default: '' },
  stripeSecretKey: { type: String, default: '' }
}, {
  timestamps: true
});

export default mongoose.models.SiteConfig || mongoose.model('SiteConfig', SiteConfigSchema);
export { ShippingZoneSchema };
