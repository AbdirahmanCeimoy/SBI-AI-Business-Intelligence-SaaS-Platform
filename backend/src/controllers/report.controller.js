const asyncHandler = require('express-async-handler');
const Report   = require('../models/Report.model');
const Sale     = require('../models/Sale.model');
const Product  = require('../models/Product.model');
const Customer = require('../models/Customer.model');

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* GET /reports/financial ─────────────────────────────────────────── */
const getFinancialSummary = asyncHandler(async (req, res) => {
  const { company_id, branch_id } = req.user;
  const filter = { company_id };
  if (branch_id) filter.branch_id = branch_id;

  const now          = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const yearStart    = new Date(now.getFullYear(), 0, 1);

  // ── Revenue (from paid sales) ──────────────────────────────────
  const [allRevenue, monthRevAgg, yearlyAgg, cogsAgg, categoryCogsAgg] = await Promise.all([
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid', createdAt: { $gte: thisMonthStart } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    // Monthly revenue last 12 months
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid', createdAt: { $gte: yearStart } } },
      { $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    // COGS (cost of goods sold) — using costPrice * qty from sales
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.product_id', foreignField: '_id', as: 'prod' } },
      { $unwind: { path: '$prod', preserveNullAndEmptyArrays: true } },
      { $group: { _id: null, totalCogs: { $sum: { $multiply: ['$prod.costPrice', '$items.quantity'] } } } },
    ]),
    // Category breakdown (by product category COGS)
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.product_id', foreignField: '_id', as: 'prod' } },
      { $unwind: { path: '$prod', preserveNullAndEmptyArrays: true } },
      { $group: {
          _id: '$prod.category',
          amount: { $sum: { $multiply: ['$prod.costPrice', '$items.quantity'] } },
        },
      },
      { $sort: { amount: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const totalRevenue  = allRevenue[0]?.total    ?? 0;
  const totalExpenses = cogsAgg[0]?.totalCogs   ?? 0;
  const netProfit     = totalRevenue - totalExpenses;
  const margin        = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const taxPayable    = totalRevenue * 0.05; // 5% estimated VAT

  // Build monthly array (Jan-Dec or last 12 months)
  const monthMap = {};
  yearlyAgg.forEach((m) => { monthMap[m._id.month] = m.revenue; });
  const monthlyRevenue = MONTH_NAMES.map((name, i) => ({
    month:   name,
    revenue: monthMap[i + 1] ?? 0,
  }));
  const maxMonthly = Math.max(...monthlyRevenue.map((m) => m.revenue), 1);

  // Expense breakdown
  const expTotal = categoryCogsAgg.reduce((s, c) => s + c.amount, 0) || 1;
  const expenseBreakdown = categoryCogsAgg.map((c) => ({
    label:  c._id ?? 'General',
    amount: c.amount,
    pct:    Math.round((c.amount / expTotal) * 100),
  }));

  res.json({
    success: true,
    data: {
      totalRevenue, totalExpenses, netProfit, margin, taxPayable,
      monthlyRevenue, maxMonthly, expenseBreakdown,
    },
  });
});

/* GET /reports/sales ─────────────────────────────────────────────── */
const getSalesReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const { company_id, branch_id } = req.user;
  const filter = { company_id };
  if (branch_id) filter.branch_id = branch_id;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to)   filter.createdAt.$lte = new Date(to);
  }

  const sales = await Sale.find(filter)
    .populate('customer_id', 'name')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.json({ success: true, data: sales });
});

/* GET /reports/inventory ─────────────────────────────────────────── */
const getInventoryReport = asyncHandler(async (req, res) => {
  const { company_id } = req.user;
  const products = await Product.find({ company_id, isActive: true })
    .select('name sku stock price costPrice category unit')
    .lean();

  res.json({ success: true, data: products });
});

/* GET /reports/export/csv ────────────────────────────────────────── */
const exportCSV = asyncHandler(async (req, res) => {
  const { company_id, branch_id } = req.user;
  const filter = { company_id };
  if (branch_id) filter.branch_id = branch_id;

  const sales = await Sale.find(filter)
    .populate('customer_id', 'name')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  const rows = [
    ['Invoice', 'Customer', 'Total', 'Payment', 'Status', 'Date'],
    ...sales.map((s) => [
      s.invoiceNumber ?? '',
      s.customer_id?.name ?? '',
      s.totalAmount.toFixed(2),
      s.paymentMethod,
      s.paymentStatus,
      new Date(s.createdAt).toLocaleDateString('en-GB'),
    ]),
  ];

  const csv = rows.map((r) => r.join(',')).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="sbi-sales-${Date.now()}.csv"`);
  res.send(csv);
});

/* Legacy endpoints ───────────────────────────────────────────────── */
const generateReport = asyncHandler(async (req, res) => {
  const { type, from, to } = req.body;
  const { company_id, branch_id, _id: generatedBy } = req.user;
  const dateFilter = { $gte: new Date(from), $lte: new Date(to) };
  let data = {};

  if (type === 'sales') {
    data = await Sale.aggregate([
      { $match: { company_id, branch_id, createdAt: dateFilter } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
  } else if (type === 'inventory') {
    data = await Product.find({ company_id, isActive: true }).select('name sku stock price category');
  } else if (type === 'customer') {
    data = await Customer.find({ company_id })
      .select('name phone totalPurchases createdAt').sort({ totalPurchases: -1 });
  }

  const report = await Report.create({
    company_id, branch_id, generatedBy, type,
    period: { from: new Date(from), to: new Date(to) }, data,
  });

  res.status(201).json(report);
});

const getReports    = asyncHandler(async (req, res) => {
  const reports = await Report.find({ company_id: req.user.company_id })
    .populate('generatedBy', 'name').sort({ createdAt: -1 });
  res.json(reports);
});

const getReportById = asyncHandler(async (req, res) => {
  const report = await Report.findOne({ _id: req.params.id, company_id: req.user.company_id })
    .populate('generatedBy', 'name');
  if (!report) { res.status(404); throw new Error('Report not found'); }
  res.json(report);
});

module.exports = {
  getFinancialSummary, getSalesReport, getInventoryReport, exportCSV,
  generateReport, getReports, getReportById,
};
