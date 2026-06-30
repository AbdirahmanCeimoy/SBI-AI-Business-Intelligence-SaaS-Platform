const express      = require('express');
const cors         = require('cors');
const morgan       = require('morgan');
const helmet       = require('helmet');
const mongoSanitize= require('express-mongo-sanitize');
const hpp          = require('hpp');
const http         = require('http');
const { Server }   = require('socket.io');
const { apiLimiter } = require('./middleware/rateLimiter.middleware');

const authRoutes        = require('./routes/auth.routes');
const userRoutes        = require('./routes/user.routes');
const companyRoutes     = require('./routes/company.routes');
const branchRoutes      = require('./routes/branch.routes');
const customerRoutes    = require('./routes/customer.routes');
const productRoutes     = require('./routes/product.routes');
const saleRoutes        = require('./routes/sale.routes');
const inventoryRoutes   = require('./routes/inventory.routes');
const notificationRoutes= require('./routes/notification.routes');
const aiRoutes          = require('./routes/ai.routes');
const reportRoutes      = require('./routes/report.routes');
const { notFound, errorHandler } = require('./middleware/error.middleware');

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

module.exports = { app, httpServer, io };
