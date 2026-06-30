const asyncHandler   = require('express-async-handler');
const Sale           = require('../models/Sale.model');
const Product        = require('../models/Product.model');
const Customer       = require('../models/Customer.model');
const InventoryLog   = require('../models/InventoryLog.model');
const Notification   = require('../models/Notification.model');
const { buildFilter } = require('../utils/buildFilter');

// POST /api/sales
const createSale = asyncHandler(async (req, res) => {
  const { customer_id, items, discount = 0, tax = 0, paymentMethod, paymentStatus, notes } = req.body;
  const { company_id, branch_id, _id: createdBy } = req.user;

  // Validate stock & compute subtotals
  const enrichedItems = [];
  let totalAmount = 0;

  for (const item of items) {
    const product = await Product.findOne({ _id: item.product_id, company_id });
    if (!product) { res.status(404); throw new Error(`Product ${item.product_id} not found`); }
    if (product.stock.quantity < item.quantity) {
      res.status(400); throw new Error(`Insufficient stock for "${product.name}"`);
    }
    const subtotal = product.price * item.quantity;
    totalAmount += subtotal;
    enrichedItems.push({ product_id: product._id, name: product.name, quantity: item.quantity, unitPrice: product.price, subtotal });

    // Deduct stock
    const prevQty = product.stock.quantity;
    product.stock.quantity -= item.quantity;
    await product.save();

    // Log inventory movement
    await InventoryLog.create({
      product_id: product._id, company_id, branch_id,
      type: 'sale', quantity: -item.quantity,
      previousStock: prevQty, newStock: product.stock.quantity,
      createdBy, reference: '',
    });

    // Low-stock alert
    if (product.stock.quantity <= product.stock.lowStockAt) {
      const notif = await Notification.create({
        company_id, branch_id, type: 'low_stock',
        title: 'Low Stock Alert',
        message: `"${product.name}" is low (${product.stock.quantity} ${product.unit} left)`,
      });
      req.app.get('io').to(String(company_id)).emit('notification', notif);
    }
  }

  totalAmount = totalAmount - discount + tax;

  const sale = await Sale.create({
    customer_id, company_id, branch_id, createdBy,
    items: enrichedItems, totalAmount, discount, tax,
    paymentMethod, paymentStatus, notes,
  });

  // Update customer total purchases
  await Customer.findByIdAndUpdate(customer_id, { $inc: { totalPurchases: totalAmount } });

  // Emit sale alert
  const saleNotif = await Notification.create({
    company_id, branch_id, type: 'sale_alert',
    title: 'New Sale', message: `Invoice ${sale.invoiceNumber} · $${totalAmount.toFixed(2)}`,
  });
  req.app.get('io').to(String(company_id)).emit('notification', saleNotif);

  const populated = await sale.populate([
    { path: 'customer_id', select: 'name phone' },
    { path: 'createdBy', select: 'name' },
  ]);
  res.status(201).json(populated);
});

// GET /api/sales
const getSales = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, from, to, status, search } = req.query;
  const filter = buildFilter(req.user);
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to)   filter.createdAt.$lte = new Date(to);
  }
  if (status) filter.paymentStatus = status;
  if (search) filter.invoiceNumber = { $regex: search, $options: 'i' };

  const [sales, total] = await Promise.all([
    Sale.find(filter)
      .populate('customer_id', 'name phone')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Sale.countDocuments(filter),
  ]);

  res.json({ sales, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// GET /api/sales/:id
const getSaleById = asyncHandler(async (req, res) => {
  const sale = await Sale.findOne({ _id: req.params.id, company_id: req.user.company_id })
    .populate('customer_id', 'name phone email')
    .populate('createdBy', 'name');
  if (!sale) { res.status(404); throw new Error('Sale not found'); }
  res.json(sale);
});

// GET /api/sales/stats/summary  — dashboard KPIs
const getSalesSummary = asyncHandler(async (req, res) => {
  const { company_id, branch_id } = req.user;
  const filter = { company_id };
  if (branch_id) filter.branch_id = branch_id;

  const now              = new Date();
  const startOfMonth     = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth   = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
  const startOfDay       = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek      = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    monthAgg, lastMonthAgg, todayCount, totalCount,
    customerTotal, newCustomerCount, lowStockCount, recentSales,
  ] = await Promise.all([
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid', createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    ]),
    Sale.aggregate([
      { $match: { ...filter, paymentStatus: 'paid', createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' } } },
    ]),
    Sale.countDocuments({ ...filter, createdAt: { $gte: startOfDay } }),
    Sale.countDocuments(filter),
    Customer.countDocuments({ company_id }),
    Customer.countDocuments({ company_id, createdAt: { $gte: startOfWeek } }),
    Product.countDocuments({ company_id, $expr: { $lte: ['$stock.quantity', '$stock.lowStockAt'] } }),
    Sale.find(filter).populate('customer_id', 'name').sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const monthlyRevenue  = monthAgg[0]?.revenue || 0;
  const lastRevenue     = lastMonthAgg[0]?.revenue || 0;
  const revenueGrowth   = lastRevenue > 0 ? ((monthlyRevenue - lastRevenue) / lastRevenue) * 100 : 0;

  res.json({
    success: true,
    data: {
      monthlyRevenue,
      revenueGrowth,
      totalSales:     totalCount,
      todaySales:     todayCount,
      totalCustomers: customerTotal,
      newCustomers:   newCustomerCount,
      lowStockCount,
      recentSales: recentSales.map((s) => ({
        _id:       s._id,
        customer:  s.customer_id,
        total:     s.totalAmount,
        status:    s.paymentStatus,
        createdAt: s.createdAt,
      })),
    },
  });
});

module.exports = { createSale, getSales, getSaleById, getSalesSummary };
