const asyncHandler = require('express-async-handler');
const InventoryLog = require('../models/InventoryLog.model');

const getLogs = asyncHandler(async (req, res) => {
  const { product_id, type, page = 1, limit = 30 } = req.query;
  const filter = { company_id: req.user.company_id, branch_id: req.user.branch_id };
  if (product_id) filter.product_id = product_id;
  if (type)       filter.type       = type;

  const [logs, total] = await Promise.all([
    InventoryLog.find(filter)
      .populate('product_id', 'name sku unit')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    InventoryLog.countDocuments(filter),
  ]);

  res.json({ logs, total, page: Number(page) });
});

module.exports = { getLogs };
