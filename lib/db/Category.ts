import mongoose, { Schema } from 'mongoose';

const AttributeSchema = new Schema({
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['text', 'number', 'boolean', 'select'], 
    required: true 
  },
  options: [String], // only for 'select'
  required: { type: Boolean, default: false }
});

const CategorySchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  ancestors: [{
    _id: { type: Schema.Types.ObjectId, ref: 'Category' },
    name: String,
    slug: String
  }],
  attributeSchema: [AttributeSchema]
}, {
  timestamps: true
});

// Index parentId and ancestors for quick searches
CategorySchema.index({ parentId: 1 });
CategorySchema.index({ 'ancestors._id': 1 });

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
export { AttributeSchema };
