const router = require('express').Router();
const { register, login, getMe, updateProfile, changePassword } = require('../controllers/auth.controller');
const { protect }   = require('../middleware/auth.middleware');
const { validate }  = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');
const { registerRules, loginRules, changePasswordRules } = require('../validators/auth.validator');

router.post('/register', authLimiter, validate(registerRules), register);
router.post('/login',    authLimiter, validate(loginRules),    login);
router.get('/me',                protect, getMe);
router.put('/profile',           protect, updateProfile);
router.put('/change-password',   protect, validate(changePasswordRules), changePassword);

module.exports = router;
