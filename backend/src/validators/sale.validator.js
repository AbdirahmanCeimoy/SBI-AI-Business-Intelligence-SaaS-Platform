const { body } = require('express-validator');

const saleRules = [
  body('customer_id').isMongoId().withMessage('Valid customer ID required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item required'),
  body('items.*.product_id').isMongoId().withMessage('Valid product ID required in each item'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Item quantity must be at least 1'),
  body('discount').optional().isFloat({ min: 0 }),
  body('tax').optional().isFloat({ min: 0 }),
  body('paymentMethod').isIn(['cash', 'card', 'mobile', 'evc_plus', 'zaad', 'sahal']).withMessage('Invalid payment method'),
  body('paymentStatus').optional().isIn(['paid', 'pending', 'partial']),
];

module.exports = { saleRules };
