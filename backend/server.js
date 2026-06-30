const dotenv     = require('dotenv');
dotenv.config();

const connectDB  = require('./src/config/db');
const { app, httpServer } = require('./src/app');

if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  httpServer.listen(PORT, () =>
    console.log(`\n🚀 SBI Server → http://localhost:${PORT} [${process.env.NODE_ENV}]\n`)
  );
}

module.exports = app; // for tests (supertest wraps the Express app directly)
