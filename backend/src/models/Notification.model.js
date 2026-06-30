const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  branch_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', default: null },
  user_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',   default: null },
  type:       { type: String, enum: ['low_stock', 'sale_alert', 'system', 'ai_insight'], required: true },
  title:      { type: String, required: true },
  message:    { type: String, required: true },
  isRead:     { type: Boolean, default: false },
}, { timestamps: true });

// Unread count + feed query
notificationSchema.index({ company_id: 1, isRead: 1, createdAt: -1 });
// User-targeted notifications
notificationSchema.index({ user_id: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
