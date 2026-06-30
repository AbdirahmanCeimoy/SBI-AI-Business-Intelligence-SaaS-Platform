const router = require('express').Router();
const { getMyCompany, updateCompany, getAllCompanies } = require('../controllers/company.controller');
const { protect }    = require('../middleware/auth.middleware');
const { authorize }  = require('../middleware/role.middleware');

router.get('/all',  protect, authorize('super_admin'), getAllCompanies);
router.get('/me',   protect, getMyCompany);
router.put('/me',   protect, authorize('company_owner'), updateCompany);

module.exports = router;
