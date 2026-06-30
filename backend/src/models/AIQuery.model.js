const mongoose = require('mongoose');

const aiQuerySchema = new mongoose.Schema({
  user_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  branch_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',  default: null },
  query:      { type: String, required: true },
  response:   { type: String, required: true },
  context:    { type: Object, default: {} },
  tokensUsed: { type: Number, default: 0 },
}, { timestamps: true });

aiQuerySchema.index({ user_id: 1, createdAt: -1 });
aiQuerySchema.index({ company_id: 1, createdAt: -1 });

module.exports = mongoose.model('AIQuery', aiQuerySchema);
