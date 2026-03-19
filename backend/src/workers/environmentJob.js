const env = require('../config/env');
const { monitorOnce } = require('../services/environmentMonitor');

let running = false;

async function startEnvironmentMonitoring() {
  const intervalMs = env.MONITOR_INTERVAL_SECONDS * 1000;

  async function tick() {
    if (running) return;
    running = true;
    try {
      await monitorOnce();
    } catch (e) {
      // Keep monitoring alive; avoid crashing server in demo.
      // eslint-disable-next-line no-console
      console.error('[monitorOnce] failed:', e?.message || e);
    } finally {
      running = false;
    }
  }

  // Start immediately, then on interval.
  await tick();
  setInterval(tick, intervalMs);
}

module.exports = { startEnvironmentMonitoring };

