const asyncHandler  = require('express-async-handler');
const Product       = require('../models/Product.model');
const InventoryLog  = require('../models/InventoryLog.model');
const { ok, created, paginated } = require('../utils/apiResponse');
const { buildFilter } = require('../utils/buildFilter');
const CrudService   = require('../services/crud.service');

const svc = CrudService(Product);

const getProducts = asyncHandler(async (req, res) => {
  const { search, category, lowStock, page = 1, limit = 30 } = req.query;
  const filter = buildFilter(req.user, { isActive: true });

  if (search)           filter.name     = { $regex: search, $options: 'i' };
  if (category)         filter.category = category;
  if (lowStock === 'true') filter.$expr = { $lte: ['$stock.quantity', '$stock.lowStockAt'] };

  const result = await svc.getAll(filter, { page, limit, sort: { name: 1 } });
  paginated(res, result);
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await svc.createOne({
    ...req.body,
    company_id: req.user.company_id,
    branch_id:  req.user.branch_id,
  });
  created(res, product);
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findOne(
    { _id: req.params.id, company_id: req.user.company_id }
  ).lean();
  if (!product) { res.status(404); throw new Error('Product not found'); }
  ok(res, product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await svc.updateOne(
    { _id: req.params.id, company_id: req.user.company_id },
    req.body
  );
  if (!product) { res.status(404); throw new Error('Product not found'); }
  ok(res, product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await svc.updateOne(
    { _id: req.params.id, company_id: req.user.company_id },
    { isActive: false }
  );
  if (!product) { res.status(404); throw new Error('Product not found'); }
  ok(res, { message: 'Product deactivated' });
});

const restockProduct = asyncHandler(async (req, res) => {
  const { quantity, notes = '' } = req.body;
  const product = await Product.findOne({ _id: req.params.id, company_id: req.user.company_id });
  if (!product) { res.status(404); throw new Error('Product not found'); }

  const prev = product.stock.quantity;
  product.stock.quantity += Number(quantity);
  await product.save();

  await InventoryLog.create({
    product_id: product._id,
    company_id: req.user.company_id,
    branch_id:  req.user.branch_id,
    type: 'restock', quantity: Number(quantity),
    previousStock: prev, newStock: product.stock.quantity,
    createdBy: req.user._id, notes,
  });

  ok(res, product);
});

module.exports = { getProducts, createProduct, getProductById, updateProduct, deleteProduct, restockProduct };
