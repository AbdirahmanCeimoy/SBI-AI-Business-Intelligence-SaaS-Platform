const router = require('express').Router();
const { getUsers, createUser, getUserById, updateUser, deleteUser } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const mgmt = ['company_owner', 'branch_manager', 'super_admin'];

router.route('/')
  .get(protect, authorize(...mgmt), getUsers)
  .post(protect, authorize('company_owner', 'super_admin'), createUser);

router.route('/:id')
  .get(protect, authorize(...mgmt), getUserById)
  .put(protect, authorize('company_owner', 'super_admin'), updateUser)
  .delete(protect, authorize('company_owner', 'super_admin'), deleteUser);

module.exports = router;
