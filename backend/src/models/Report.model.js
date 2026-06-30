const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  company_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  branch_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',  default: null },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  type:        { type: String, enum: ['sales', 'inventory', 'customer', 'financial'], required: true },
  period: {
    from: { type: Date, required: true },
    to:   { type: Date, required: true },
  },
  data: { type: Object, default: {} },
}, { timestamps: true });

reportSchema.index({ company_id: 1, createdAt: -1 });
reportSchema.index({ company_id: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
