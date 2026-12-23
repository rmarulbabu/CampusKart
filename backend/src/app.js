'use strict';

const express = require('express');
const cors = require('cors');
const { corsOrigins } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/error');
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const favoriteRoutes = require('./routes/favorites');
const chatRoutes = require('./routes/chats');

const app = express();

app.disable('x-powered-by');

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (no Origin header) and configured origins.
      // Disallowed origins simply get no CORS headers instead of a 500.
      if (!origin || corsOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

const health = (req, res) => res.json({ status: 'ok', app: 'CampusKart' });
app.get('/health', health);
app.get('/api/health', health);

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/chats', chatRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
