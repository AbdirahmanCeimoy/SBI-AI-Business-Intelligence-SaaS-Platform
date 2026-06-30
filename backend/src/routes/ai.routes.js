const router = require('express').Router();
const { askAI, getAIHistory } = require('../controllers/ai.controller');
const { protect }   = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.post('/query',    protect, authorize('company_owner', 'branch_manager', 'accountant'), askAI);
router.get('/history',   protect, getAIHistory);

module.exports = router;
