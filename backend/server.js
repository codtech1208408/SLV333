require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const { connectDB, getDbStatus } = require('./config/db');
const ensureDb = require('./middleware/ensureDb');
const authRoutes = require('./routes/auth');
const marketRoutes = require('./routes/markets');
const userActivityRoutes = require('./routes/userActivity');
const webhookRoutes = require('./routes/webhooks');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Health check endpoint reporting database connection state
app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    return res.json({
      ok: true,
      service: 'slv333-backend',
      dbState: getDbStatus(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      service: 'slv333-backend',
      dbState: getDbStatus(),
      error: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Ensure DB connection before all API routes
app.use('/api', ensureDb);

app.use('/api/auth', authRoutes);
app.use('/api/markets', marketRoutes);
app.use('/api/app', userActivityRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', webhookRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('[SLV333 API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SLV333 backend listening on port ${PORT}`);
  });
}

module.exports = app;
