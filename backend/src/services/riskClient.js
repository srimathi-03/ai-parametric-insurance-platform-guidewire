const axios = require('axios');
const env = require('../config/env');

async function getRiskScore({ rainfallMm, temperatureC, aqi }) {
  // AI service expects rainfall_mm, temperature_c, aqi
  const res = await axios.post(env.RISK_ENGINE_URL, {
    rainfall_mm: rainfallMm,
    temperature_c: temperatureC,
    aqi
  }, { timeout: 10000 });

  if (!res.data?.risk_score && res.data?.risk_score !== 0) {
    throw new Error('Risk engine returned unexpected response');
  }
  return Number(res.data.risk_score);
}

module.exports = { getRiskScore };

