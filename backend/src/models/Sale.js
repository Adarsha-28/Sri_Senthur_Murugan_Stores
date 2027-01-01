import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    amountPaise: { type: Number, required: true, min: 1 },
    paymentMode: { type: String, enum: ['cash', 'gpay'], default: 'cash', required: true },
    description: { type: String, default: '', trim: true },
    businessDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

saleSchema.index({ businessDate: -1 });
saleSchema.index({ category: 1, businessDate: -1 });

export const Sale = mongoose.model('Sale', saleSchema);
