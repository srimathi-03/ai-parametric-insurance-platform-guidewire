const axios = require('axios');
const env = require('../config/env');

function mockWeather() {
  // Rough demo values; tune as needed.
  const temperatureC = 25 + Math.random() * 20; // 25-45
  const rainfallMm = Math.random() < 0.35 ? 60 * Math.random() : 5 * Math.random(); // occasional heavy rain
  return { rainfallMm: Number(rainfallMm.toFixed(1)), temperatureC: Number(temperatureC.toFixed(1)) };
}

async function getWeather({ lat, lon }) {
  if (!env.WEATHER_API_KEY) return mockWeather();

  // OpenWeather "Current Weather Data" endpoint.
  const base = String(env.WEATHER_API_BASE_URL).replace(/\/$/, '');
  const res = await axios.get(`${base}/weather`, {
    params: {
      lat,
      lon,
      appid: env.WEATHER_API_KEY,
      units: 'metric'
    },
    timeout: 10000
  });

  const temperatureC = res.data?.main?.temp;
  const rain1h = res.data?.rain?.['1h'];
  const rain3h = res.data?.rain?.['3h'];
  const rainfallMm = rain1h ?? rain3h ?? 0;

  if (temperatureC === undefined || temperatureC === null) {
    throw new Error('Weather API missing temperature');
  }

  return {
    rainfallMm: Number(rainfallMm) || 0,
    temperatureC: Number(temperatureC)
  };
}

module.exports = { getWeather };

