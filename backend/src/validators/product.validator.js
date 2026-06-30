const { body } = require('express-validator');

const productRules = [
  body('name').trim().notEmpty().withMessage('Product name required').isLength({ max: 120 }),
  body('sku').trim().notEmpty().withMessage('SKU required').isAlphanumeric().isLength({ max: 30 }),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('costPrice').isFloat({ min: 0 }).withMessage('Cost price must be a positive number'),
  body('stock.quantity').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('stock.lowStockAt').optional().isInt({ min: 0 }),
];

const restockRules = [
  body('quantity').isInt({ min: 1 }).withMessage('Restock quantity must be at least 1'),
];

module.exports = { productRules, restockRules };
