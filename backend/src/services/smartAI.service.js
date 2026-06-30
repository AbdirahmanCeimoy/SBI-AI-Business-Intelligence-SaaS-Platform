const Sale     = require('../models/Sale.model');
const Product  = require('../models/Product.model');
const Customer = require('../models/Customer.model');

const now = () => new Date();
const monthStart  = (offset = 0) => { const d = now(); return new Date(d.getFullYear(), d.getMonth() - offset, 1); };
const monthName   = (offset = 0) => { const d = now(); return new Date(d.getFullYear(), d.getMonth() - offset, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }); };
const usd         = (n) => `$${Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function detectIntent(q) {
  const s = q.toLowerCase();
  if (/dakhlig|revenue|income|bishaanee|how much.*earn|waxaan keenay|lacagta/.test(s)) {
    if (/compar|isbar|3 month|last.*month|bishii hore|saddex|3.*bilood/.test(s)) return 'monthly_comparison';
    return 'revenue';
  }
  if (/top|best.?sell|suuqsi|faa'iido.*badan|ugu badan|highest|most sold/.test(s)) return 'top_products';
  if (/low.?stock|heerka hooseeya|yaraanaya|dhamaaday|out.?of.?stock|restock|inventory.*low/.test(s)) return 'low_stock';
  if (/customer|macaamiisha|client|buyer|ugu badan.*macmiil/.test(s)) return 'customers';
  if (/product|badeecad|inventory|stock|item/.test(s)) return 'inventory_summary';
  if (/compare|isbar|month.*month|trend|growth/.test(s)) return 'monthly_comparison';
  return 'overview';
}

async function handleRevenue(filter) {
  const thisStart = monthStart(0);
  const lastStart = monthStart(1);

  const [thisMonth, lastMonth, allTime] = await Promise.all([
    Sale.aggregate([{ $match: { ...filter, createdAt: { $gte: thisStart } } }, { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }]),
    Sale.aggregate([{ $match: { ...filter, createdAt: { $gte: lastStart, $lt: thisStart } } }, { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }]),
    Sale.aggregate([{ $match: filter }, { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }]),
  ]);

  const thisRev  = thisMonth[0]?.total  ?? 0;
  const lastRev  = lastMonth[0]?.total  ?? 0;
  const thisCount = thisMonth[0]?.count ?? 0;
  const change   = lastRev > 0 ? ((thisRev - lastRev) / lastRev * 100).toFixed(1) : null;
  const arrow    = change === null ? '' : Number(change) >= 0 ? '▲' : '▼';
  const color    = change === null ? '' : Number(change) >= 0 ? 'color:#22c55e' : 'color:#ef4444';

  return `
<b>Dakhliga Bishaan — ${monthName(0)}</b><br>
<br>
💰 <b>Dakhliga:</b> <span style="font-size:1.2em">${usd(thisRev)}</span><br>
🧾 <b>Iibka tirada:</b> ${thisCount} ganacsiyood<br>
📅 <b>Bishii hore (${monthName(1)}):</b> ${usd(lastRev)}<br>
${change !== null ? `📊 <b>Isbeddelka:</b> <span style="${color}">${arrow} ${Math.abs(Number(change))}%</span><br>` : ''}
🏦 <b>Dakhliga wadarta ah:</b> ${usd(allTime[0]?.total ?? 0)} (${allTime[0]?.count ?? 0} ganacsiyood)<br>
<br>
<i>Revenue for ${monthName(0)}: <b>${usd(thisRev)}</b> from ${thisCount} sales.${change !== null ? ` ${Number(change) >= 0 ? 'Up' : 'Down'} ${Math.abs(Number(change))}% vs last month.` : ''}</i>
  `.trim();
}

async function handleTopProducts(filter) {
  const top = await Sale.aggregate([
    { $match: filter },
    { $unwind: '$items' },
    { $group: { _id: '$items.name', revenue: { $sum: '$items.subtotal' }, qty: { $sum: '$items.quantity' } } },
    { $sort: { revenue: -1 } },
    { $limit: 5 },
  ]);

  if (!top.length) return '<b>Wali iib la diiwaan gelinin.</b><br><i>No sales recorded yet.</i>';

  const rows = top.map((p, i) =>
    `<tr><td><b>#${i + 1}</b></td><td>${p._id}</td><td>${usd(p.revenue)}</td><td>${p.qty} units</td></tr>`
  ).join('');

  return `
<b>Top 5 Badeecadaha Ugu Badan Iibka</b><br><i>Top 5 Best-Selling Products</i><br><br>
<table style="width:100%;border-collapse:collapse;font-size:0.9em">
  <thead><tr style="border-bottom:1px solid #333">
    <th style="text-align:left;padding:4px 8px">#</th>
    <th style="text-align:left;padding:4px 8px">Badeecad / Product</th>
    <th style="text-align:left;padding:4px 8px">Dakhliga / Revenue</th>
    <th style="text-align:left;padding:4px 8px">Tirada / Qty</th>
  </tr></thead>
  <tbody>${rows}</tbody>
</table>
  `.trim();
}

async function handleLowStock(filter) {
  const items = await Product.find({
    company_id: filter.company_id,
    isActive: true,
    $expr: { $lte: ['$stock.quantity', '$stock.lowStockAt'] },
  }).select('name stock unit').limit(15).lean();

  if (!items.length) {
    return '<b>Badeecad heerka hooseeya ah majirto.</b> ✅<br><i>No low-stock products — inventory is healthy!</i>';
  }

  const rows = items.map((p) => {
    const qty = p.stock?.quantity ?? 0;
    const low = p.stock?.lowStockAt ?? 10;
    const urgent = qty === 0;
    const color  = urgent ? 'color:#ef4444' : 'color:#f59e0b';
    const badge  = urgent ? '🔴 Dhamaaday' : '🟡 Yaraanaya';
    return `<tr><td>${p.name}</td><td style="${color}"><b>${qty}</b> ${p.unit ?? 'pcs'}</td><td style="color:#6b7280">min ${low}</td><td>${badge}</td></tr>`;
  }).join('');

  return `
<b>Badeecadaha Heerka Hooseeya (${items.length})</b><br><i>Low Stock Items</i><br><br>
<table style="width:100%;border-collapse:collapse;font-size:0.9em">
  <thead><tr style="border-bottom:1px solid #333">
    <th style="text-align:left;padding:4px 8px">Badeecad</th>
    <th style="text-align:left;padding:4px 8px">Tirada</th>
    <th style="text-align:left;padding:4px 8px">Xaddiga</th>
    <th style="text-align:left;padding:4px 8px">Xaaladda</th>
  </tr></thead>
  <tbody>${rows}</tbody>
</table>
<br><i>⚠️ Restock these items to avoid lost sales.</i>
  `.trim();
}

async function handleMonthlyComparison(filter) {
  const threeAgo = monthStart(2);

  const monthly = await Sale.aggregate([
    { $match: { ...filter, createdAt: { $gte: threeAgo } } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  if (!monthly.length) return '<b>Xogta maaha weli jiro.</b><br><i>No sales data for the last 3 months yet.</i>';

  const rows = monthly.map((m) => {
    const label = new Date(m._id.year, m._id.month - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
    return `<tr><td><b>${label}</b></td><td>${usd(m.total)}</td><td>${m.count} sales</td></tr>`;
  }).join('');

  const totals  = monthly.map(m => m.total);
  const highest = Math.max(...totals);
  const best    = monthly[totals.indexOf(highest)];
  const bestLabel = new Date(best._id.year, best._id.month - 1, 1).toLocaleString('en-US', { month: 'long' });

  return `
<b>Dakhliga 3da Bilood ee Dambe — Isbarbardhig</b><br><i>Revenue Comparison Last 3 Months</i><br><br>
<table style="width:100%;border-collapse:collapse;font-size:0.9em">
  <thead><tr style="border-bottom:1px solid #333">
    <th style="text-align:left;padding:4px 8px">Bishii</th>
    <th style="text-align:left;padding:4px 8px">Dakhliga</th>
    <th style="text-align:left;padding:4px 8px">Iibka</th>
  </tr></thead>
  <tbody>${rows}</tbody>
</table>
<br>🏆 <b>Bishii ugu fiican:</b> ${bestLabel} (${usd(highest)})
  `.trim();
}

async function handleCustomers(filter) {
  const [total, topBuyers, recentNew] = await Promise.all([
    Customer.countDocuments({ company_id: filter.company_id }),
    Customer.find({ company_id: filter.company_id }).sort({ totalPurchases: -1 }).limit(5).select('name totalPurchases').lean(),
    Customer.countDocuments({ company_id: filter.company_id, createdAt: { $gte: monthStart(0) } }),
  ]);

  const rows = topBuyers.map((c, i) =>
    `<tr><td><b>#${i + 1}</b></td><td>${c.name}</td><td>${usd(c.totalPurchases)}</td></tr>`
  ).join('');

  return `
<b>Macaamiisha</b><br><i>Customers</i><br><br>
👥 <b>Wadarta macaamiisha:</b> ${total}<br>
🆕 <b>Macaamiil cusub bishaan:</b> ${recentNew}<br>
<br>
${topBuyers.length ? `<b>Top 5 Macaamiisha Ugu Badan:</b><br><i>Top 5 Customers by Purchases</i><br><br>
<table style="width:100%;border-collapse:collapse;font-size:0.9em">
  <thead><tr style="border-bottom:1px solid #333">
    <th style="text-align:left;padding:4px 8px">#</th><th style="text-align:left;padding:4px 8px">Magaca</th><th style="text-align:left;padding:4px 8px">Iibka</th>
  </tr></thead><tbody>${rows}</tbody>
</table>` : '<i>No purchase data yet.</i>'}
  `.trim();
}

async function handleInventorySummary(filter) {
  const [totalProducts, activeProducts, lowStockCount, totalValue] = await Promise.all([
    Product.countDocuments({ company_id: filter.company_id }),
    Product.countDocuments({ company_id: filter.company_id, isActive: true }),
    Product.countDocuments({ company_id: filter.company_id, isActive: true, $expr: { $lte: ['$stock.quantity', '$stock.lowStockAt'] } }),
    Product.aggregate([
      { $match: { company_id: filter.company_id, isActive: true } },
      { $group: { _id: null, value: { $sum: { $multiply: ['$costPrice', '$stock.quantity'] } } } },
    ]),
  ]);

  return `
<b>Kооntadda Badeecadaha — Inventory Summary</b><br><br>
📦 <b>Wadarta badeecadaha:</b> ${totalProducts} (${activeProducts} firfircoon)<br>
⚠️ <b>Heerka hooseeya:</b> ${lowStockCount} badeecadood<br>
💵 <b>Qiimaha kaydka:</b> ${usd(totalValue[0]?.value ?? 0)}<br>
<br>
<i>Total ${activeProducts} active products with ${usd(totalValue[0]?.value ?? 0)} inventory value. ${lowStockCount > 0 ? `⚠️ ${lowStockCount} items need restocking.` : '✅ All items are well-stocked.'}</i>
  `.trim();
}

async function handleOverview(filter) {
  const thisStart = monthStart(0);
  const [sales, products, customers, thisMonth] = await Promise.all([
    Sale.aggregate([{ $match: filter }, { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }]),
    Product.countDocuments({ company_id: filter.company_id, isActive: true }),
    Customer.countDocuments({ company_id: filter.company_id }),
    Sale.aggregate([{ $match: { ...filter, createdAt: { $gte: thisStart } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
  ]);

  return `
<b>Guudmarka Ganacsiga — Business Overview</b><br><br>
💰 <b>Dakhliga bishaan:</b> ${usd(thisMonth[0]?.total ?? 0)}<br>
🧾 <b>Wadarta iibka:</b> ${usd(sales[0]?.total ?? 0)} (${sales[0]?.count ?? 0} ganacsiyood)<br>
📦 <b>Badeecadaha:</b> ${products} cayaara<br>
👥 <b>Macaamiisha:</b> ${customers}<br>
<br>
<i>Ask me about revenue, top products, low stock, customers, or monthly comparison!</i><br>
<i>Su'aal ii weydii dakhliga, badeecadaha, macaamiisha, ama isbarbardhigga.</i>
  `.trim();
}

async function generateResponse(query, companyId, branchId) {
  const filter = { company_id: companyId };
  if (branchId) filter.branch_id = branchId;

  const intent = detectIntent(query);

  switch (intent) {
    case 'revenue':             return handleRevenue(filter);
    case 'top_products':        return handleTopProducts(filter);
    case 'low_stock':           return handleLowStock(filter);
    case 'monthly_comparison':  return handleMonthlyComparison(filter);
    case 'customers':           return handleCustomers(filter);
    case 'inventory_summary':   return handleInventorySummary(filter);
    default:                    return handleOverview(filter);
  }
}

module.exports = { generateResponse };
