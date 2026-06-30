require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB connected');

  // Use raw mongoose to bypass model hooks completely
  const db = mongoose.connection.db;

  await db.collection('users').deleteMany({});
  await db.collection('companies').deleteMany({});

  const companyId = new mongoose.Types.ObjectId();
  const userId    = new mongoose.Types.ObjectId();
  const now       = new Date();

  // Hash manually — no model hook involved
  const passwordHash = await bcrypt.hash('Admin1234!', 12);

  await db.collection('companies').insertOne({
    _id:       companyId,
    name:      'SBI Demo Company',
    email:     'demo@sbi.so',
    owner_id:  userId,
    createdAt: now,
    updatedAt: now,
  });

  await db.collection('users').insertOne({
    _id:        userId,
    name:       'Ahmed Hassan',
    email:      'admin@sbi.so',
    password:   passwordHash,
    role:       'company_owner',
    company_id: companyId,
    branch_id:  null,
    avatar:     '',
    isActive:   true,
    createdAt:  now,
    updatedAt:  now,
  });

  // Verify password works
  const saved = await db.collection('users').findOne({ email: 'admin@sbi.so' });
  const ok    = await bcrypt.compare('Admin1234!', saved.password);

  if (!ok) {
    console.error('❌ Password verify failed!');
    process.exit(1);
  }

  console.log('\n✅ Seed complete & password verified!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Email   : admin@sbi.so');
  console.log('  Password: Admin1234!');
  console.log('  Role    : company_owner');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
}

seed().catch(err => { console.error('❌', err.message); process.exit(1); });
