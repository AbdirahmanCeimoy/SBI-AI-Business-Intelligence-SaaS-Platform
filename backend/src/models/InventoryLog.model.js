const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
  product_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  company_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  branch_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',  default: null },
  type:          { type: String, enum: ['restock', 'sale', 'adjustment', 'transfer'], required: true },
  quantity:      { type: Number, required: true },
  previousStock: { type: Number, required: true },
  newStock:      { type: Number, required: true },
  reference:     { type: String, default: '' },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  notes:         { type: String, default: '' },
}, { timestamps: true });

inventoryLogSchema.index({ product_id: 1, createdAt: -1 });
inventoryLogSchema.index({ company_id: 1, branch_id: 1, createdAt: -1 });
inventoryLogSchema.index({ company_id: 1, branch_id: 1, type: 1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
