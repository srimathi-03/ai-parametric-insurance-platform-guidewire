require('dotenv').config();

function must(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function toNumber(name, fallback) {
  const v = process.env[name];
  if (v === undefined || v === '') return fallback;
  const n = Number(v);
  if (Number.isNaN(n)) throw new Error(`Invalid number for env var ${name}: ${v}`);
  return n;
}

function toBool(name, fallback) {
  const v = process.env[name];
  if (v === undefined || v === '') return fallback;
  return ['1', 'true', 'TRUE', 'yes', 'YES'].includes(String(v));
}

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: toNumber('PORT', 4000),

  DB_HOST: must('DB_HOST'),
  DB_PORT: toNumber('DB_PORT', 3306),
  DB_USER: must('DB_USER'),
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: must('DB_NAME'),

  JWT_SECRET: must('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  RISK_ENGINE_URL: process.env.RISK_ENGINE_URL || 'http://localhost:5050/predict',

  MONITOR_INTERVAL_SECONDS: toNumber('MONITOR_INTERVAL_SECONDS', 20),
  THRESHOLD_HEAVY_RAINFALL_MM: toNumber('THRESHOLD_HEAVY_RAINFALL_MM', 50),
  THRESHOLD_HIGH_TEMPERATURE_C: toNumber('THRESHOLD_HIGH_TEMPERATURE_C', 40),
  THRESHOLD_HIGH_AQI: toNumber('THRESHOLD_HIGH_AQI', 150),
  MONITOR_LAT: toNumber('MONITOR_LAT', 12.9716),
  MONITOR_LON: toNumber('MONITOR_LON', 77.5946),
  MONITOR_CITY: process.env.MONITOR_CITY || 'Area',

  CLAIM_APPROVAL_THRESHOLD_RISK_SCORE: toNumber('CLAIM_APPROVAL_THRESHOLD_RISK_SCORE', 60),
  PAYOUT_ENABLED: toBool('PAYOUT_ENABLED', true),

  WEATHER_API_KEY: process.env.WEATHER_API_KEY || '',
  WEATHER_API_BASE_URL: process.env.WEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  POLLUTION_API_KEY: process.env.POLLUTION_API_KEY || '',
  POLLUTION_API_BASE_URL: process.env.POLLUTION_API_BASE_URL || '',

  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  RAZORPAY_CURRENCY: process.env.RAZORPAY_CURRENCY || 'INR',
  RAZORPAY_BASE_URL: process.env.RAZORPAY_BASE_URL || 'https://api.razorpay.com/v1',

  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || ''
};

module.exports = env;

