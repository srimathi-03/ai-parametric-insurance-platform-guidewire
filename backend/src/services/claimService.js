const db = require('../config/db');
const env = require('../config/env');
const fraudService = require('./fraudService');
const policyService = require('./policyService');

function computeParametricPayout({ coverageAmount, riskScore }) {
  // Demo payout mapping: riskScore 0..100 => 20%..70% of coverage (capped).
  const multiplier = Math.min(0.7, 0.2 + riskScore / 200);
  const payout = Number(coverageAmount) * multiplier;
  return Number(payout.toFixed(2));
}

async function createClaimsForEnvironmentalEvent({ environmentalEventId, riskScore }) {
  const policies = await policyService.getActivePoliciesForClaim();
  const approvalThreshold = env.CLAIM_APPROVAL_THRESHOLD_RISK_SCORE;

  const createdClaims = [];
  for (const policy of policies) {
    const eligibility = await fraudService.validateEligibility(policy);
    if (!eligibility.eligible) continue;

    const isDup = await fraudService.hasDuplicateClaim({ policyId: policy.id, environmentalEventId });
    if (isDup) continue;

    const claimAmount = computeParametricPayout({ coverageAmount: policy.coverage_amount, riskScore });
    const status = riskScore >= approvalThreshold ? 'APPROVED' : 'PENDING';

    const res = await db.execute(
      `
      INSERT INTO Claims
        (policy_id, environmental_event_id, claim_amount, risk_score, status, created_at)
      VALUES (?, ?, ?, ?, ?, NOW())
      `,
      [policy.id, environmentalEventId, claimAmount, riskScore, status]
    );

    createdClaims.push({ claimId: res.insertId, status, claimAmount });
  }

  return createdClaims;
}

async function getClaimsForWorker(workerId) {
  return db.query(
    `
    SELECT c.*, t.status AS transaction_status
    FROM Claims c
    JOIN Policies p ON p.id = c.policy_id
    LEFT JOIN Transactions t ON t.claim_id = c.id
    WHERE p.worker_id = ?
    ORDER BY c.created_at DESC
    `,
    [workerId]
  );
}

async function getClaimByIdForWorker(workerId, claimId) {
  const rows = await db.query(
    `
    SELECT c.*, t.*
    FROM Claims c
    JOIN Policies p ON p.id = c.policy_id
    LEFT JOIN Transactions t ON t.claim_id = c.id
    WHERE p.worker_id = ?
      AND c.id = ?
    `,
    [workerId, claimId]
  );
  return rows[0] || null;
}

module.exports = {
  createClaimsForEnvironmentalEvent,
  getClaimsForWorker,
  getClaimByIdForWorker
};

