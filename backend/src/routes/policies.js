const express = require('express');
const { body, validationResult, query } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const policyService = require('../services/policyService');

const router = express.Router();

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  return null;
}

router.get('/active', authMiddleware.authRequired, async (req, res) => {
  const workerId = req.user.workerId;
  const policy = await policyService.getActivePolicyByWorker(workerId);
  return res.json({ policy });
});

router.get('/', authMiddleware.authRequired, async (req, res) => {
  const workerId = req.user.workerId;
  const policies = await policyService.getPoliciesByWorker(workerId);
  return res.json({ policies });
});

router.post(
  '/',
  [
    body('coverage_amount').isNumeric().custom(v => v > 0).withMessage('coverage_amount must be > 0'),
    body('startDate').optional().isISO8601().toDate()
  ],
  authMiddleware.authRequired,
  async (req, res) => {
    const validation = handleValidation(req, res);
    if (validation) return;

    const workerId = req.user.workerId;
    const { coverage_amount, startDate } = req.body;
    const created = await policyService.createWeeklyPolicy({ workerId, coverageAmount: coverage_amount, startDate });
    return res.status(201).json({ policy: created });
  }
);

module.exports = router;

