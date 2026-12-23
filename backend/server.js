'use strict';

const mongoose = require('mongoose');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { port, nodeEnv, assertProductionConfig } = require('./src/config/env');

async function start() {
  // Exits with a clear error in production if JWT_SECRET / MONGODB_URI are unsafe.
  assertProductionConfig();

  await connectDB();

  const server = app.listen(port, () => {
    console.log(`CampusKart API listening on port ${port} (${nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  console.error(`Failed to start CampusKart API: ${err.message}`);
  process.exit(1);
});
