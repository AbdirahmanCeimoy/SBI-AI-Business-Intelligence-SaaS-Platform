const express      = require('express');
const dotenv       = require('dotenv');
const cors         = require('cors');
const morgan       = require('morgan');
const helmet       = require('helmet');
const mongoSanitize= require('express-mongo-sanitize');
const hpp          = require('hpp');
const http         = require('http');
const { Server }   = require('socket.io');
const connectDB    = require('./src/config/db');
const { apiLimiter } = require('./src/middleware/rateLimiter.middleware');

const authRoutes        = require('./src/routes/auth.routes');
const userRoutes        = require('./src/routes/user.routes');
const companyRoutes     = require('./src/routes/company.routes');
const branchRoutes      = require('./src/routes/branch.routes');
const customerRoutes    = require('./src/routes/customer.routes');
const productRoutes     = require('./src/routes/product.routes');
const saleRoutes        = require('./src/routes/sale.routes');
const inventoryRoutes   = require('./src/routes/inventory.routes');
const notificationRoutes= require('./src/routes/notification.routes');
const aiRoutes          = require('./src/routes/ai.routes');
const reportRoutes      = require('./src/routes/report.routes');
const { notFound, errorHandler } = require('./src/middleware/error.middleware');

dotenv.config();
connectDB();

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_URL, credentials: true },
});
app.set('io', io);

// ── Security ────────────────────────────────────────────────────
app.use(helmet());                     // HTTP headers
app.use(mongoSanitize());              // NoSQL injection
app.use(hpp());                        // HTTP parameter pollution
app.use(express.json({ limit: '10kb' }));  // payload size cap

// ── CORS ────────────────────────────────────────────────────────
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000').split(',');
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('CORS policy: origin not allowed'));
  },
  credentials: true,
}));

if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// ── Global rate limit ───────────────────────────────────────────
app.use('/api', apiLimiter);

// ── Routes ──────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/companies',     companyRoutes);
app.use('/api/branches',      branchRoutes);
app.use('/api/customers',     customerRoutes);
app.use('/api/products',      productRoutes);
app.use('/api/sales',         saleRoutes);
app.use('/api/inventory',     inventoryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai',            aiRoutes);
app.use('/api/reports',       reportRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ success: true, project: 'SBI — AI Business Intelligence SaaS Platform' })
);

app.use(notFound);
app.use(errorHandler);

// ── Socket.IO ────────────────────────────────────────────────────
io.on('connection', (socket) => {
  socket.on('join-company', (id) => socket.join(String(id)));
  socket.on('join-branch',  (id) => socket.join(String(id)));
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () =>
  console.log(`\n🚀 SBI Server → http://localhost:${PORT} [${process.env.NODE_ENV}]\n`)
);

module.exports = app; // for tests
