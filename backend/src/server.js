const app = require('./app');
const env = require('../config/env');
const { testConnection, closePool } = require('../db/database');

async function startServer() {
  try {
    await testConnection();
    console.log(`✅ Connected to MySQL database "${env.db.name}" at ${env.db.host}:${env.db.port}`);
  } catch (err) {
    console.warn(
      `⚠️  MySQL connection check failed (${err.message}). Server will still start, but DB routes require MySQL running.`
    );
  }

  const server = app.listen(env.port, () => {
    console.log(
      `🚀 Portfolio API listening on http://localhost:${env.port}${env.apiPrefix} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      try {
        await closePool();
      } catch (err) {
        console.error('Error closing MySQL pool:', err.message);
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
