const express = require('express');
const auth = require('../middleware/auth');
const claimService = require('../services/claimService');

const router = express.Router();

router.get('/', auth.authRequired, async (req, res) => {
  const workerId = req.user.workerId;
  const claims = await claimService.getClaimsForWorker(workerId);
  return res.json({ claims });
});

router.get('/:id', auth.authRequired, async (req, res) => {
  const workerId = req.user.workerId;
  const claimId = req.params.id;
  const claim = await claimService.getClaimByIdForWorker(workerId, claimId);
  if (!claim) return res.status(404).json({ message: 'Claim not found' });
  return res.json({ claim });
});

module.exports = router;

