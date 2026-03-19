const db = require('../config/db');

async function getAdminAnalytics() {
  const workers = await db.query(`SELECT COUNT(*) AS total FROM Workers`);
  const activePolicies = await db.query(`SELECT COUNT(*) AS total FROM Policies WHERE status='ACTIVE' AND NOW() BETWEEN start_date AND end_date`);
  const claims = await db.query(`SELECT status, COUNT(*) AS total FROM Claims GROUP BY status`);
  const payouts = await db.query(
    `
    SELECT
      SUM(t.amount) AS total_payout_amount,
      COUNT(*) AS total_transactions
    FROM Transactions t
    WHERE t.status IN ('SIMULATED_SUCCESS','PAID')
    `
  );
  const eventsLast = await db.query(
    `
    SELECT
      created_at,
      event_type,
      rainfall_mm,
      temperature_c,
      aqi,
      risk_score
    FROM EnvironmentalEvents
    ORDER BY created_at DESC
    LIMIT 30
    `
  );

  const claimTrend = await db.query(
    `
    SELECT
      DATE(created_at) AS day,
      status,
      COUNT(*) AS total
    FROM Claims
    GROUP BY day, status
    ORDER BY day DESC
    LIMIT 60
    `
  );

  return {
    workers: workers[0]?.total ?? 0,
    activePolicies: activePolicies[0]?.total ?? 0,
    claimsByStatus: claims.map(r => ({ status: r.status, total: r.total })),
    payoutSummary: {
      totalPayoutAmount: payouts[0]?.total_payout_amount ?? 0,
      totalTransactions: payouts[0]?.total_transactions ?? 0
    },
    eventsLast,
    claimTrend
  };
}

async function getAdminTables({ limit = 25, offset = 0 }) {
  const [workers, policies, claims, events] = await Promise.all([
    db.query(`SELECT id, full_name, email, role, created_at FROM Workers ORDER BY created_at DESC LIMIT ? OFFSET ?`, [limit, offset]),
    db.query(
      `SELECT * FROM Policies ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    ),
    db.query(`SELECT * FROM Claims ORDER BY created_at DESC LIMIT ? OFFSET ?`, [limit, offset]),
    db.query(`SELECT * FROM EnvironmentalEvents ORDER BY created_at DESC LIMIT ? OFFSET ?`, [limit, offset])
  ]);

  return { workers, policies, claims, events };
}

module.exports = { getAdminAnalytics, getAdminTables };

