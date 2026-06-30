const asyncHandler   = require('express-async-handler');
const Notification   = require('../models/Notification.model');

const getNotifications = asyncHandler(async (req, res) => {
  const notifs = await Notification.find({
    company_id: req.user.company_id,
    $or: [{ user_id: req.user._id }, { user_id: null }],
  }).sort({ createdAt: -1 }).limit(50);
  res.json(notifs);
});

const markRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { company_id: req.user.company_id, isRead: false },
    { isRead: true }
  );
  res.json({ message: 'All notifications marked as read' });
});

const markOneRead = asyncHandler(async (req, res) => {
  const notif = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  res.json(notif);
});

module.exports = { getNotifications, markRead, markOneRead };
