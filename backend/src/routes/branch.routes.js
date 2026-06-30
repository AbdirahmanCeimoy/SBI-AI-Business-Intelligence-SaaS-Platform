const router = require('express').Router();
const { getBranches, createBranch, updateBranch, deleteBranch } = require('../controllers/branch.controller');
const { protect }   = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.route('/')
  .get(protect, getBranches)
  .post(protect, authorize('company_owner', 'super_admin'), createBranch);

router.route('/:id')
  .put(protect, authorize('company_owner', 'super_admin'), updateBranch)
  .delete(protect, authorize('company_owner', 'super_admin'), deleteBranch);

module.exports = router;
