const express = require('express');
const auth = require('../middleware/auth');
const db = require('../config/db');

const router = express.Router();

router.get('/', auth.authRequired, async (req, res) => {
  const workerId = req.user.workerId;
  const rows = await db.query(
    `
    SELECT t.*, c.claim_amount, c.risk_score, c.status AS claim_status
    FROM Transactions t
    JOIN Claims c ON c.id = t.claim_id
    JOIN Policies p ON p.id = c.policy_id
    WHERE p.worker_id = ?
    ORDER BY t.created_at DESC
    `,
    [workerId]
  );
  return res.json({ transactions: rows });
});

module.exports = router;

