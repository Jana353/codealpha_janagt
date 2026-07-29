import mongoose, { Schema } from 'mongoose';

const AddressSchema = new Schema({
  label: { type: String, default: 'Home' },
  recipientName: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  country: { type: String, required: true },
  phone: { type: String, required: true },
  isDefault: { type: Boolean, default: false }
});

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  role: { 
    type: String, 
    enum: ['customer', 'admin', 'vendor', 'support'], 
    default: 'customer' 
  },
  addresses: [AddressSchema],
  wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  vendorStatus: { 
    type: String, 
    enum: ['none', 'pending', 'approved', 'rejected'], 
    default: 'none' 
  },
  vendorDetails: {
    shopName: String,
    description: String,
    commissionRate: { type: Number, default: 10 } // percentage commission for vendor sales
  }
}, {
  timestamps: true
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
export { AddressSchema };
