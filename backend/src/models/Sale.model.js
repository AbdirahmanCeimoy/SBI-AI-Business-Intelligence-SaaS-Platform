const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:       { type: String, required: true },
  quantity:   { type: Number, required: true, min: 1 },
  unitPrice:  { type: Number, required: true },
  subtotal:   { type: Number, required: true },
}, { _id: false });

const saleSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  customer_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  company_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Company',  required: true },
  branch_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',   default: null },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  items:         { type: [saleItemSchema], required: true },
  totalAmount:   { type: Number, required: true },
  discount:      { type: Number, default: 0 },
  tax:           { type: Number, default: 0 },
  paymentMethod: { type: String, enum: ['cash', 'card', 'mobile', 'evc_plus', 'zaad', 'sahal'], default: 'cash' },
  paymentStatus: { type: String, enum: ['paid', 'pending', 'partial'], default: 'paid' },
  notes:         { type: String, default: '' },
}, { timestamps: true });

// Primary list query: company + branch, sorted by date
saleSchema.index({ company_id: 1, branch_id: 1, createdAt: -1 });
// Dashboard aggregation: filter paid sales by date
saleSchema.index({ company_id: 1, branch_id: 1, paymentStatus: 1, createdAt: -1 });
// Customer purchase history
saleSchema.index({ customer_id: 1, createdAt: -1 });

saleSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Sale').countDocuments();
    this.invoiceNumber = `SBI-INV-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Sale', saleSchema);
