const asyncHandler = require('express-async-handler');
const Customer     = require('../models/Customer.model');
const Sale         = require('../models/Sale.model');
const { ok, created, paginated } = require('../utils/apiResponse');
const { buildFilter } = require('../utils/buildFilter');
const CrudService  = require('../services/crud.service');

const svc = CrudService(Customer);

const getCustomers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const filter = buildFilter(req.user);

  if (search) filter.$or = [
    { name:  { $regex: search, $options: 'i' } },
    { phone: { $regex: search, $options: 'i' } },
  ];

  const result = await svc.getAll(filter, { page, limit });
  paginated(res, result);
});

const createCustomer = asyncHandler(async (req, res) => {
  const customer = await svc.createOne({
    ...req.body,
    company_id: req.user.company_id,
    branch_id:  req.user.branch_id,
  });
  created(res, customer);
});

const getCustomerById = asyncHandler(async (req, res) => {
  const [customer, recentSales] = await Promise.all([
    Customer.findOne({ _id: req.params.id, company_id: req.user.company_id }).lean(),
    Sale.find({ customer_id: req.params.id })
      .select('invoiceNumber totalAmount paymentStatus createdAt')
      .sort({ createdAt: -1 }).limit(10).lean(),
  ]);
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  ok(res, { ...customer, recentSales });
});

const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await svc.updateOne(
    { _id: req.params.id, company_id: req.user.company_id },
    req.body
  );
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  ok(res, customer);
});

const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await svc.deleteOne({ _id: req.params.id, company_id: req.user.company_id });
  if (!customer) { res.status(404); throw new Error('Customer not found'); }
  ok(res, { message: 'Customer removed' });
});

module.exports = { getCustomers, createCustomer, getCustomerById, updateCustomer, deleteCustomer };
