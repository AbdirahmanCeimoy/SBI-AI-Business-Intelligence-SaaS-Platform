/**
 * Demo data seed script
 * Run: node src/scripts/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User         = require('../models/User.model');
const Product      = require('../models/Product.model');
const Customer     = require('../models/Customer.model');
const Sale         = require('../models/Sale.model');
const InventoryLog = require('../models/InventoryLog.model');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sbi-platform';

const PRODUCTS_DATA = [
  { name: 'Laptop Dell XPS',      sku: 'LAPTOP001', price: 850, costPrice: 620, category: 'Electronics', stock: { quantity: 15, lowStockAt: 3 } },
  { name: 'iPhone Case Premium',  sku: 'CASE001',   price: 25,  costPrice: 8,   category: 'Accessories', stock: { quantity: 80, lowStockAt: 10 } },
  { name: 'Office Chair',         sku: 'CHAIR001',  price: 180, costPrice: 95,  category: 'Furniture',   stock: { quantity: 12, lowStockAt: 3 } },
  { name: 'Wireless Headphones',  sku: 'HEAD001',   price: 120, costPrice: 55,  category: 'Electronics', stock: { quantity: 25, lowStockAt: 5 } },
  { name: 'USB-C Hub 7-Port',     sku: 'HUB001',    price: 45,  costPrice: 18,  category: 'Electronics', stock: { quantity: 40, lowStockAt: 8 } },
  { name: 'Notebook A4 Pack',     sku: 'NOTE001',   price: 12,  costPrice: 4,   category: 'Stationery',  stock: { quantity: 200, lowStockAt: 30 } },
  { name: 'Coffee Machine',       sku: 'COFFEE001', price: 320, costPrice: 195, category: 'Appliances',  stock: { quantity: 8,  lowStockAt: 2 } },
  { name: 'Standing Desk',        sku: 'DESK001',   price: 450, costPrice: 280, category: 'Furniture',   stock: { quantity: 6,  lowStockAt: 2 } },
];

const CUSTOMERS_DATA = [
  { name: 'Ahmed Hassan',      email: 'ahmed@example.so',   phone: '+252612000001', address: 'Mogadishu, Hodan' },
  { name: 'Fadumo Abdi',       email: 'fadumo@example.so',  phone: '+252612000002', address: 'Mogadishu, Wadajir' },
  { name: 'Omar Mohamed',      email: 'omar@example.so',    phone: '+252612000003', address: 'Mogadishu, Warta Nabadda' },
  { name: 'Caasha Yusuf',      email: 'caasha@example.so',  phone: '+252612000004', address: 'Mogadishu, Shibis' },
  { name: 'Mahad Ibrahim',     email: 'mahad@example.so',   phone: '+252612000005', address: 'Mogadishu, Boondheere' },
  { name: 'Sahra Nuur',        email: 'sahra@example.so',   phone: '+252618000006', address: 'Mogadishu, Dharkenley' },
  { name: 'Cabdiraxman Ali',   email: 'cabdi@example.so',   phone: '+252618000007', address: 'Hargeisa, Berbera Road' },
  { name: 'Khadija Omar',      email: 'khadija@example.so', phone: '+252618000008', address: 'Kismayo, Town' },
];

function randomBetween(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function daysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d; }

async function seed() {
  console.log('🔗 Connecting to MongoDB…');
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected');

  // ── Find the company owner (prefer admin@sbi.io, fallback to first owner) ──
  let owner = await User.findOne({ email: 'admin@sbi.io' });
  if (!owner) owner = await User.findOne({ role: 'company_owner' });
  if (!owner) {
    console.error('❌ No company_owner found. Register first via the app.');
    process.exit(1);
  }
  console.log(`👤 Using owner: ${owner.name} (company: ${owner.company_id})`);

  const company_id = owner.company_id;
  const branch_id  = owner.branch_id ?? null;

  // ── Products ────────────────────────────────────────────────────
  console.log('\n📦 Seeding products…');
  const products = [];
  for (const pd of PRODUCTS_DATA) {
    const exists = await Product.findOne({ sku: pd.sku, company_id });
    if (exists) {
      products.push(exists);
      console.log(`  ⏭  ${pd.name} already exists`);
    } else {
      const p = await Product.create({ ...pd, company_id, branch_id });
      products.push(p);
      console.log(`  ✅ Created ${pd.name}`);
    }
  }

  // ── Customers ────────────────────────────────────────────────────
  console.log('\n👥 Seeding customers…');
  const customers = [];
  for (const cd of CUSTOMERS_DATA) {
    const exists = await Customer.findOne({ email: cd.email, company_id });
    if (exists) {
      customers.push(exists);
      console.log(`  ⏭  ${cd.name} already exists`);
    } else {
      const c = await Customer.create({ ...cd, company_id, branch_id });
      customers.push(c);
      console.log(`  ✅ Created ${cd.name}`);
    }
  }

  // ── Sales (30 sales spread across last 3 months) ─────────────────
  console.log('\n🧾 Seeding sales…');
  const existingCount = await Sale.countDocuments({ company_id });
  if (existingCount >= 20) {
    console.log(`  ⏭  ${existingCount} sales already exist — skipping`);
  } else {
    for (let i = 0; i < 30; i++) {
      const customer = customers[randomBetween(0, customers.length - 1)];
      const numItems = randomBetween(1, 3);
      const usedIdxs = new Set();
      const items = [];

      for (let j = 0; j < numItems; j++) {
        let idx;
        do { idx = randomBetween(0, products.length - 1); } while (usedIdxs.has(idx));
        usedIdxs.add(idx);
        const product  = products[idx];
        const quantity = randomBetween(1, 3);
        const subtotal = product.price * quantity;
        items.push({
          product_id: product._id,
          name:       product.name,
          quantity,
          unitPrice:  product.price,
          subtotal,
        });
      }

      const totalAmount = items.reduce((s, it) => s + it.subtotal, 0);
      const daysBack    = randomBetween(0, 89);
      const createdAt   = daysAgo(daysBack);

      const PAYMENT_METHODS = ['cash', 'evc_plus', 'zaad', 'card', 'sahal'];
      const paymentMethod = PAYMENT_METHODS[randomBetween(0, PAYMENT_METHODS.length - 1)];

      const sale = new Sale({
        customer_id: customer._id,
        company_id, branch_id,
        createdBy: owner._id,
        items, totalAmount,
        paymentMethod, paymentStatus: 'paid',
        createdAt, updatedAt: createdAt,
      });
      await sale.save();

      // Update customer total purchases
      await Customer.findByIdAndUpdate(customer._id, { $inc: { totalPurchases: totalAmount } });

      // Deduct stock (best effort — don't go negative)
      for (const it of items) {
        const prod = await Product.findById(it.product_id);
        if (prod && prod.stock.quantity >= it.quantity) {
          const prev = prod.stock.quantity;
          prod.stock.quantity -= it.quantity;
          await prod.save();
          await InventoryLog.create({
            product_id: prod._id, company_id, branch_id,
            type: 'sale', quantity: -it.quantity,
            previousStock: prev, newStock: prod.stock.quantity,
            createdBy: owner._id,
          });
        }
      }

      process.stdout.write(`  ✅ Sale ${i + 1}/30 — ${customer.name} — $${totalAmount.toFixed(2)}\n`);
    }
  }

  console.log('\n🎉 Seed complete! Refresh your dashboard.');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
