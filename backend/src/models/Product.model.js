const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  sku:        { type: String, required: true, uppercase: true },
  category:   { type: String, default: 'General', index: true },
  price:      { type: Number, required: true, min: 0 },
  costPrice:  { type: Number, required: true, min: 0 },
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  branch_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',  default: null },
  stock: {
    quantity:   { type: Number, default: 0, min: 0 },
    lowStockAt: { type: Number, default: 10 },
  },
  unit:     { type: String, default: 'pcs' },
  image:    { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ company_id: 1, sku: 1 }, { unique: true });
productSchema.index({ company_id: 1, branch_id: 1, isActive: 1 });
productSchema.index({ company_id: 1, branch_id: 1, category: 1 });
// Partial index for low-stock dashboard query — only indexes active products
productSchema.index(
  { company_id: 1, branch_id: 1, 'stock.quantity': 1 },
  { partialFilterExpression: { isActive: true } }
);

module.exports = mongoose.model('Product', productSchema);
