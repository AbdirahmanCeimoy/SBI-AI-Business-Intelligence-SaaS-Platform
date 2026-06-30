const { body } = require('express-validator');

const customerRules = [
  body('name').trim().notEmpty().withMessage('Customer name required').isLength({ max: 100 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim().isLength({ max: 20 }),
];

module.exports = { customerRules };
