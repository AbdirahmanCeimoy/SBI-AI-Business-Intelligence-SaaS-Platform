const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  manager_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  address:    { type: String, default: '' },
  phone:      { type: String, default: '' },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true });

branchSchema.index({ company_id: 1, isActive: 1 });

module.exports = mongoose.model('Branch', branchSchema);
