const db = require('../config/db');
const env = require('../config/env');
const riskClient = require('./riskClient');
const weatherClient = require('./weatherClient');
const pollutionClient = require('./pollutionClient');

function computePremium({ coverageAmount, riskScore }) {
  // Demo pricing: 2% base + risk markup.
  const baseRate = 0.02;
  const riskMarkupRate = riskScore / 10000; // riskScore 0..100 => 0..1%
  const premium = Number(coverageAmount) * (baseRate + riskMarkupRate);
  return Number(premium.toFixed(2));
}

async function getCurrentEnvForPricing() {
  const lat = env.MONITOR_LAT;
  const lon = env.MONITOR_LON;
  const [weather, aqi] = await Promise.all([weatherClient.getWeather({ lat, lon }), pollutionClient.getAqi({ lat, lon })]);
  return { ...weather, aqi };
}

async function createWeeklyPolicy({ workerId, coverageAmount, startDate }) {
  const sDate = startDate ? new Date(startDate) : new Date();
  if (Number.isNaN(sDate.getTime())) throw new Error('Invalid startDate');

  const eDate = new Date(sDate);
  eDate.setDate(eDate.getDate() + 6); // weekly => 7 days inclusive

  const { rainfallMm, temperatureC, aqi } = await getCurrentEnvForPricing();
  const riskScore = await riskClient.getRiskScore({ rainfallMm, temperatureC, aqi });
  const premium = computePremium({ coverageAmount, riskScore });

  const created = await db.execute(
    `
    INSERT INTO Policies
      (worker_id, coverage_amount, premium, start_date, end_date, status, created_at)
    VALUES (?, ?, ?, ?, ?, 'ACTIVE', NOW())
    `,
    [workerId, coverageAmount, premium, sDate, eDate]
  );

  return {
    policyId: created.insertId,
    premium,
    riskScore,
    pricingEnv: { rainfallMm, temperatureC, aqi },
    startDate: sDate,
    endDate: eDate
  };
}

async function getActivePolicyByWorker(workerId) {
  const rows = await db.query(
    `
    SELECT *
    FROM Policies
    WHERE worker_id = ?
      AND status = 'ACTIVE'
      AND NOW() BETWEEN start_date AND end_date
    ORDER BY start_date DESC
    LIMIT 1
    `,
    [workerId]
  );
  return rows[0] || null;
}

async function getPoliciesByWorker(workerId) {
  return db.query(
    `
    SELECT *
    FROM Policies
    WHERE worker_id = ?
    ORDER BY start_date DESC
    `,
    [workerId]
  );
}

async function getActivePoliciesForClaim() {
  return db.query(
    `
    SELECT p.*
    FROM Policies p
    WHERE p.status = 'ACTIVE'
      AND NOW() BETWEEN p.start_date AND p.end_date
    `
  );
}

module.exports = {
  createWeeklyPolicy,
  getActivePolicyByWorker,
  getPoliciesByWorker,
  getActivePoliciesForClaim
};

