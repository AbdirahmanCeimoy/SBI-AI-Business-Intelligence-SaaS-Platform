const rateLimit = require('express-rate-limit');

const isTest = process.env.NODE_ENV === 'test';
const skip = () => isTest;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { success: false, message: 'Too many login attempts — try again in 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
  skip,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120,
  message: { success: false, message: 'Too many requests — slow down' },
  standardHeaders: true,
  legacyHeaders: false,
  skip,
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, message: 'AI query limit reached — wait a moment' },
  standardHeaders: true,
  legacyHeaders: false,
  skip,
});

module.exports = { authLimiter, apiLimiter, aiLimiter };
