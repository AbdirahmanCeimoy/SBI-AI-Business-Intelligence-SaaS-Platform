const router = require('express').Router();
const { createSale, getSales, getSaleById, getSalesSummary } = require('../controllers/sale.controller');
const { protect }   = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { validate }  = require('../middleware/validate.middleware');
const { saleRules } = require('../validators/sale.validator');
const { ROLE_GROUPS } = require('../constants/roles');

router.get('/stats/summary', protect, authorize(...ROLE_GROUPS.ANALYTICS), getSalesSummary);

router.route('/')
  .get(protect, getSales)
  .post(protect, authorize(...ROLE_GROUPS.SALES), validate(saleRules), createSale);

router.get('/:id', protect, getSaleById);

module.exports = router;
