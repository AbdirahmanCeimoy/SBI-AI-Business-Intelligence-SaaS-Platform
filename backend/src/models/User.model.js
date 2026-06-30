const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: {
    type: String,
    enum: ['super_admin', 'company_owner', 'branch_manager', 'sales_officer', 'inventory_officer', 'accountant'],
    required: true,
  },
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
  branch_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Branch',  default: null },
  avatar:     { type: String, default: '' },
  isActive:   { type: Boolean, default: true },
  lastLogin:  { type: Date },
  resetPasswordToken:   { type: String, default: undefined, select: false },
  resetPasswordExpires: { type: Date,   default: undefined, select: false },
}, { timestamps: true });

// Compound indexes for multi-tenant queries
userSchema.index({ company_id: 1, isActive: 1 });
userSchema.index({ company_id: 1, branch_id: 1 });
userSchema.index({ company_id: 1, role: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
