const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const riskClient = require('../services/riskClient');
const env = require('../config/env');
const weatherClient = require('../services/weatherClient');
const pollutionClient = require('../services/pollutionClient');

const router = express.Router();

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  return null;
}

router.post(
  '/score',
  auth.authRequired,
  [
    body('rainfallMm').isNumeric(),
    body('temperatureC').isNumeric(),
    body('aqi').isNumeric()
  ],
  async (req, res) => {
    const validation = handleValidation(req, res);
    if (validation) return;
    const { rainfallMm, temperatureC, aqi } = req.body;
    const risk_score = await riskClient.getRiskScore({ rainfallMm, temperatureC, aqi });
    return res.json({ risk_score });
  }
);

router.get('/current', auth.authRequired, async (req, res) => {
  const lat = env.MONITOR_LAT;
  const lon = env.MONITOR_LON;
  const [{ rainfallMm, temperatureC }, aqi] = await Promise.all([
    weatherClient.getWeather({ lat, lon }),
    pollutionClient.getAqi({ lat, lon })
  ]);
  const risk_score = await riskClient.getRiskScore({ rainfallMm, temperatureC, aqi });
  return res.json({ risk_score, rainfallMm, temperatureC, aqi });
});

module.exports = router;

