import mongoose, { Schema } from 'mongoose';

const OrderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  sku: { type: String, required: true },
  variantId: { type: Schema.Types.ObjectId, default: null },
  qty: { type: Number, required: true },
  priceAtPurchase: { type: Number, required: true },
  vendorId: { type: Schema.Types.ObjectId, ref: 'User', default: null }
});

const StatusHistorySchema = new Schema({
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'],
    required: true
  },
  changedAt: { type: Date, default: Date.now },
  comment: String
});

const OrderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  guestSessionId: { type: String, default: null },
  email: { type: String, required: true },
  items: [OrderItemSchema],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  statusHistory: [StatusHistorySchema],
  paymentInfo: {
    gateway: { type: String, default: 'stripe' },
    paymentIntentId: { type: String },
    status: {
      type: String,
      enum: ['unpaid', 'paid', 'failed', 'refunded'],
      default: 'unpaid'
    }
  },
  shippingAddress: {
    recipientName: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true }
  },
  couponCode: { type: String, default: null }
}, {
  timestamps: true
});

OrderSchema.index({ userId: 1 });
OrderSchema.index({ status: 1 });
OrderSchema.index({ createdAt: -1 });

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
export { OrderItemSchema, StatusHistorySchema };
