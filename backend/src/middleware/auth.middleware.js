const jwt  = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User.model');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    throw new Error('Not authorized — no token');
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error('Not authorized — invalid or expired token');
  }
  const user = await User.findById(decoded.id).select('-password');

  if (!user || !user.isActive) {
    res.status(401);
    throw new Error('Not authorized — user inactive or not found');
  }

  req.user = user;
  next();
});

module.exports = { protect };
