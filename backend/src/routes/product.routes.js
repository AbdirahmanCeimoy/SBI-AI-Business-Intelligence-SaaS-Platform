const router = require('express').Router();
const { getProducts, createProduct, getProductById, updateProduct, deleteProduct, restockProduct } = require('../controllers/product.controller');
const { protect }   = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { validate }  = require('../middleware/validate.middleware');
const { productRules, restockRules } = require('../validators/product.validator');
const { ROLE_GROUPS } = require('../constants/roles');

router.route('/')
  .get(protect, getProducts)
  .post(protect, authorize(...ROLE_GROUPS.INVENTORY), validate(productRules), createProduct);

router.put('/:id/restock', protect, authorize(...ROLE_GROUPS.INVENTORY), validate(restockRules), restockProduct);

router.route('/:id')
  .get(protect, getProductById)
  .put(protect, authorize(...ROLE_GROUPS.INVENTORY), updateProduct)
  .delete(protect, authorize(...ROLE_GROUPS.INVENTORY), deleteProduct);

module.exports = router;
