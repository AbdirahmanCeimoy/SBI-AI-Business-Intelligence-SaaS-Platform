const router = require('express').Router();
const { getLogs } = require('../controllers/inventory.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getLogs);

module.exports = router;
