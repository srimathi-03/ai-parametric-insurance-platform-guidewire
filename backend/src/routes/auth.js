const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const passwordService = require('../services/passwordService');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  return null;
}

router.post(
  '/register',
  [
    body('full_name').isString().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 8, max: 200 }),
    body('phone').optional().isString().isLength({ min: 8, max: 20 }),
    body('city').optional().isString().isLength({ min: 1, max: 80 })
  ],
  async (req, res) => {
    const validation = handleValidation(req, res);
    if (validation) return;

    const { full_name, email, password, phone, city } = req.body;
    const existing = await db.query(`SELECT id FROM Workers WHERE email = ? LIMIT 1`, [email]);
    if (existing.length) return res.status(409).json({ message: 'Email already registered' });

    const password_hash = await passwordService.hashPassword(password);
    const result = await db.execute(
      `
      INSERT INTO Workers
        (full_name, email, password_hash, phone, city, role, created_at)
      VALUES (?, ?, ?, ?, ?, 'worker', NOW())
      `,
      [full_name, email, password_hash, phone || null, city || null]
    );

    return res.status(201).json({ workerId: result.insertId });
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 8 })
  ],
  async (req, res) => {
    const validation = handleValidation(req, res);
    if (validation) return;

    const { email, password } = req.body;
    const rows = await db.query(`SELECT * FROM Workers WHERE email = ? LIMIT 1`, [email]);
    const worker = rows[0];
    if (!worker) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await passwordService.verifyPassword(password, worker.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { workerId: worker.id, role: worker.role, email: worker.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    return res.json({
      token,
      worker: {
        id: worker.id,
        full_name: worker.full_name,
        email: worker.email,
        phone: worker.phone,
        city: worker.city,
        role: worker.role
      }
    });
  }
);

router.get('/me', authRequired, async (req, res) => {
  const workerId = req.user.workerId;
  const rows = await db.query(`SELECT id, full_name, email, phone, city, role, created_at FROM Workers WHERE id = ?`, [workerId]);
  const worker = rows[0];
  if (!worker) return res.status(404).json({ message: 'Worker not found' });

  const activePolicies = await db.query(
    `SELECT * FROM Policies WHERE worker_id = ? AND status='ACTIVE' AND NOW() BETWEEN start_date AND end_date ORDER BY start_date DESC LIMIT 1`,
    [workerId]
  );

  return res.json({
    worker,
    activePolicy: activePolicies[0] || null
  });
});

module.exports = router;

