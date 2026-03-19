const express = require('express');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const env = require('../config/env');
const db = require('../config/db');
const passwordService = require('../services/passwordService');
const analyticsService = require('../services/analyticsService');

const router = express.Router();

router.post('/seed', admin.adminRequired, async (req, res) => {
  // Only an admin can seed again; first time bootstrapping is done via manual call with ADMIN_EMAIL/PASSWORD.
  const { email, password } = req.body || {};
  const targetEmail = email || env.ADMIN_EMAIL;
  const targetPassword = password || env.ADMIN_PASSWORD;
  if (!targetEmail || !targetPassword) return res.status(400).json({ message: 'ADMIN_EMAIL/ADMIN_PASSWORD not set' });

  const existing = await db.query(`SELECT id FROM Workers WHERE email = ? LIMIT 1`, [targetEmail]);
  if (existing.length) return res.json({ message: 'Admin already exists', workerId: existing[0].id });

  const password_hash = await passwordService.hashPassword(targetPassword);
  const result = await db.execute(
    `
    INSERT INTO Workers
      (full_name, email, password_hash, role, created_at)
    VALUES (?, ?, ?, 'admin', NOW())
    `,
    [`Admin`, targetEmail, password_hash]
  );

  return res.status(201).json({ message: 'Admin seeded', workerId: result.insertId });
});

// Seed endpoint that doesn't require auth (for first-time setup).
router.post('/seed-public', async (req, res) => {
  const targetEmail = env.ADMIN_EMAIL;
  const targetPassword = env.ADMIN_PASSWORD;
  if (!targetEmail || !targetPassword) return res.status(400).json({ message: 'ADMIN_EMAIL/ADMIN_PASSWORD not set' });

  const existing = await db.query(`SELECT id FROM Workers WHERE email = ? LIMIT 1`, [targetEmail]);
  if (existing.length) return res.json({ message: 'Admin already exists', workerId: existing[0].id });

  const password_hash = await passwordService.hashPassword(targetPassword);
  const result = await db.execute(
    `
    INSERT INTO Workers
      (full_name, email, password_hash, role, created_at)
    VALUES (?, ?, ?, 'admin', NOW())
    `,
    [`Admin`, targetEmail, password_hash]
  );

  return res.status(201).json({ message: 'Admin seeded', workerId: result.insertId });
});

router.get('/analytics', admin.adminRequired, async (req, res) => {
  const data = await analyticsService.getAdminAnalytics();
  return res.json({ analytics: data });
});

router.get('/tables', admin.adminRequired, async (req, res) => {
  const limit = Number(req.query.limit || 25);
  const offset = Number(req.query.offset || 0);
  const data = await analyticsService.getAdminTables({ limit, offset });
  return res.json(data);
});

module.exports = router;

