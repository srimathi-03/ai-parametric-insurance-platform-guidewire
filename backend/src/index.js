const env = require('./config/env');
const { createApp } = require('./app');
const { startEnvironmentMonitoring } = require('./workers/environmentJob');
const db = require('./config/db');

async function start() {
  // Validate DB connectivity early (fails fast).
  await db.pool.getConnection();

  const app = createApp();
  app.listen(env.PORT, async () => {
    // eslint-disable-next-line no-console
    console.log(`[backend] listening on http://localhost:${env.PORT}`);
    // eslint-disable-next-line no-console
    console.log('[backend] starting environment monitoring job...');
    try {
      await startEnvironmentMonitoring();
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[backend] monitoring failed:', e?.message || e);
    }
  });
}

start().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('[backend] startup failed:', e?.message || e);
  process.exit(1);
});

