const db = require('../config/db');

async function hasDuplicateClaim({ policyId, environmentalEventId }) {
  const rows = await db.query(
    `
      SELECT id
      FROM Claims
      WHERE policy_id = ?
        AND environmental_event_id = ?
      LIMIT 1
    `,
    [policyId, environmentalEventId]
  );
  return rows.length > 0;
}

async function validateEligibility({ policyRow }) {
  // Policy checks are already constrained in the query, but we re-check for defense-in-depth.
  if (!policyRow) return { eligible: false, reason: 'Missing policy' };
  if (policyRow.status !== 'ACTIVE') return { eligible: false, reason: 'Policy not active' };
  const now = new Date();
  const start = new Date(policyRow.start_date);
  const end = new Date(policyRow.end_date);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return { eligible: false, reason: 'Invalid policy dates' };
  if (now < start || now > end) return { eligible: false, reason: 'Policy not in coverage window' };
  return { eligible: true };
}

module.exports = {
  hasDuplicateClaim,
  validateEligibility
};

