const router = require('express').Router();
const {
  register, login, getMe, updateProfile, changePassword,
  forgotPassword, resetPassword,
} = require('../controllers/auth.controller');
const { protect }   = require('../middleware/auth.middleware');
const { validate }  = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');
const {
  registerRules, loginRules, changePasswordRules,
  forgotPasswordRules, resetPasswordRules,
} = require('../validators/auth.validator');

router.post('/register', authLimiter, validate(registerRules), register);
router.post('/login',    authLimiter, validate(loginRules),    login);
router.get('/me',                protect, getMe);
router.put('/profile',           protect, updateProfile);
router.put('/change-password',   protect, validate(changePasswordRules), changePassword);
router.post('/forgot-password',  authLimiter, validate(forgotPasswordRules), forgotPassword);
router.put('/reset-password/:token', authLimiter, validate(resetPasswordRules), resetPassword);

module.exports = router;
