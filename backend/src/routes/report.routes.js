const router = require('express').Router();
const {
  getFinancialSummary, getSalesReport, getInventoryReport, exportCSV,
  generateReport, getReports, getReportById,
} = require('../controllers/report.controller');
const { protect }   = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const allowed = ['company_owner', 'branch_manager', 'accountant'];

router.get('/financial',       protect, authorize(...allowed), getFinancialSummary);
router.get('/sales',           protect, authorize(...allowed), getSalesReport);
router.get('/inventory',       protect, authorize(...allowed), getInventoryReport);
router.get('/export/:type',    protect, authorize(...allowed), exportCSV);
router.route('/').get(protect, authorize(...allowed), getReports)
                 .post(protect, authorize(...allowed), generateReport);
router.get('/:id',             protect, authorize(...allowed), getReportById);

module.exports = router;
