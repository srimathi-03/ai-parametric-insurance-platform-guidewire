const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const policyRoutes = require('./routes/policies');
const riskRoutes = require('./routes/risk');
const environmentRoutes = require('./routes/environment');
const claimRoutes = require('./routes/claims');
const transactionRoutes = require('./routes/transactions');
const adminRoutes = require('./routes/admin');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRoutes);
  app.use('/api/policies', policyRoutes);
  app.use('/api/risk', riskRoutes);
  app.use('/api/environment', environmentRoutes);
  app.use('/api/claims', claimRoutes);
  app.use('/api/transactions', transactionRoutes);
  app.use('/api/admin', adminRoutes);

  // Basic error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };

