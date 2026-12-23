'use strict';

require('dotenv').config();

const DEV_JWT_SECRET = 'campuskart-dev-only-secret-change-me';

// Placeholder / well-known values that must never be used in production.
const WEAK_JWT_SECRETS = new Set([
  DEV_JWT_SECRET,
  'replace-with-a-long-random-secret',
  'secret',
  'jwtsecret',
  'your-jwt-secret',
  'changeme',
]);

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function isWeakJwtSecret(secret) {
  return !secret || secret.length < 16 || WEAK_JWT_SECRETS.has(secret);
}

/**
 * Fail fast in production when required configuration is missing or unsafe.
 * Called by server.js before connecting to the database / listening.
 */
function assertProductionConfig() {
  if (!isProduction) return;

  if (isWeakJwtSecret(process.env.JWT_SECRET)) {
    console.error(
      'FATAL: JWT_SECRET is missing, shorter than 16 characters, or still set to a ' +
        'default/placeholder value. Set a long random JWT_SECRET before running in production.'
    );
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error('FATAL: MONGODB_URI is not set. Set it before running in production.');
    process.exit(1);
  }
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (isProduction && isWeakJwtSecret(secret)) {
    // server.js exits before this point in production; this is a safety net.
    throw new Error('JWT_SECRET is missing or too weak for production.');
  }
  return secret || DEV_JWT_SECRET;
}

const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

module.exports = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campuskart',
  corsOrigins,
  getJwtSecret,
  assertProductionConfig,
};
