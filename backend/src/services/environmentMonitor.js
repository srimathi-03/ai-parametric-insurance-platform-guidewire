const db = require('../config/db');
const env = require('../config/env');
const weatherClient = require('./weatherClient');
const pollutionClient = require('./pollutionClient');
const riskClient = require('./riskClient');
const claimService = require('./claimService');
const payoutService = require('./payoutService');

function detectDisruption({ rainfallMm, temperatureC, aqi }) {
  const types = [];
  if (rainfallMm >= env.THRESHOLD_HEAVY_RAINFALL_MM) types.push('HEAVY_RAIN');
  if (temperatureC >= env.THRESHOLD_HIGH_TEMPERATURE_C) types.push('EXTREME_HEAT');
  if (aqi >= env.THRESHOLD_HIGH_AQI) types.push('HIGH_AQI');
  return types;
}

async function shouldCreateEvent({ eventType }) {
  const rows = await db.query(
    `
    SELECT id, created_at
    FROM EnvironmentalEvents
    WHERE event_type = ?
    ORDER BY created_at DESC
    LIMIT 1
    `,
    [eventType]
  );
  if (!rows[0]) return true;
  const lastTs = new Date(rows[0].created_at);
  const diffMs = Date.now() - lastTs.getTime();
  return diffMs > env.MONITOR_INTERVAL_SECONDS * 1000 * 0.9;
}

async function monitorOnce() {
  const lat = env.MONITOR_LAT;
  const lon = env.MONITOR_LON;
  const [{ rainfallMm, temperatureC }, aqi] = await Promise.all([
    weatherClient.getWeather({ lat, lon }),
    pollutionClient.getAqi({ lat, lon })
  ]);

  const riskScore = await riskClient.getRiskScore({ rainfallMm, temperatureC, aqi });
  const types = detectDisruption({ rainfallMm, temperatureC, aqi });
  if (types.length === 0) return { triggered: false };

  const eventType = types.join('|');
  const okToCreate = await shouldCreateEvent({ eventType });
  if (!okToCreate) return { triggered: false, reason: 'Duplicate recent event' };

  const created = await db.execute(
    `
    INSERT INTO EnvironmentalEvents
      (event_type, city, latitude, longitude, rainfall_mm, temperature_c, aqi, risk_score, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `,
    [eventType, env.MONITOR_CITY, lat, lon, rainfallMm, temperatureC, aqi, riskScore]
  );

  const environmentalEventId = created.insertId;
  await claimService.createClaimsForEnvironmentalEvent({ environmentalEventId, riskScore });
  await payoutService.processApprovedClaims();

  return {
    triggered: true,
    environmentalEventId,
    eventType,
    riskScore,
    readings: { rainfallMm, temperatureC, aqi }
  };
}

module.exports = { monitorOnce };

