const axios = require('axios');
const env = require('../config/env');

function mockPollution() {
  // 0-300 AQI-like scale for demo.
  const aqi = Math.random() < 0.3 ? 170 + Math.random() * 80 : Math.random() * 120;
  return Number(aqi.toFixed(1));
}

async function getAqi({ lat, lon }) {
  // OpenWeather "Air Pollution" endpoint.
  // If pollution-specific env vars are not set, reuse the weather API config.
  const baseFromEnv = env.POLLUTION_API_BASE_URL || env.WEATHER_API_BASE_URL;
  const apiKey = env.POLLUTION_API_KEY || env.WEATHER_API_KEY;

  if (!apiKey) return mockPollution();

  const base = String(baseFromEnv).replace(/\/$/, '');
  const url = `${base}/air_pollution`;

  const res = await axios.get(url, {
    params: { lat, lon, appid: apiKey },
    timeout: 10000
  });

  const aqiFromProvider = res.data?.list?.[0]?.main?.aqi;
  if (aqiFromProvider === undefined || aqiFromProvider === null) return mockPollution();

  // OpenWeather returns AQI category 1..5. Convert to an approximate AQI scale.
  // 1 -> 0-50, 5 -> 300+
  const mapping = { 1: 25, 2: 75, 3: 150, 4: 200, 5: 350 };
  return Number((mapping[aqiFromProvider] ?? mockPollution()).toFixed(1));
}

module.exports = { getAqi };

