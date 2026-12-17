import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { getConfig } from './config/env.js';

async function startServer() {
  const config = getConfig();
  await connectDB(config.mongoUri);

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`DevTrack API server listening on port ${config.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DevTrack API server:', err);
  process.exit(1);
});
