const express = require('express');
const auth = require('../middleware/auth');
const { monitorOnce } = require('../services/environmentMonitor');
const db = require('../config/db');

const router = express.Router();

router.post('/poll', auth.authRequired, async (req, res) => {
  const result = await monitorOnce();
  return res.json(result);
});

router.get('/events', auth.authRequired, async (req, res) => {
  const rows = await db.query(
    `
    SELECT id, event_type, city, rainfall_mm, temperature_c, aqi, risk_score, created_at
    FROM EnvironmentalEvents
    ORDER BY created_at DESC
    LIMIT 20
    `
  );
  return res.json({ events: rows });
});

module.exports = router;

