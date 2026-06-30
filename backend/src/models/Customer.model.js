const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  email:          { type: String, default: '', lowercase: true },
  phone:          { type: String, default: '' },
  address:        { type: String, default: '' },
  company_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  branch_id:      { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',  default: null },
  totalPurchases: { type: Number, default: 0 },
}, { timestamps: true });

customerSchema.index({ company_id: 1, branch_id: 1 });
customerSchema.index({ company_id: 1, branch_id: 1, name: 1 });
customerSchema.index({ company_id: 1, branch_id: 1, totalPurchases: -1 });

module.exports = mongoose.model('Customer', customerSchema);
