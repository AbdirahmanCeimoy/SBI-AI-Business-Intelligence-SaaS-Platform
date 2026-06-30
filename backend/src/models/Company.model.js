const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  phone:    { type: String, default: '' },
  address:  { type: String, default: '' },
  logo:     { type: String, default: '' },
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subscription: {
    plan:      { type: String, enum: ['free', 'basic', 'pro'], default: 'free' },
    status:    { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    expiresAt: { type: Date },
  },
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
