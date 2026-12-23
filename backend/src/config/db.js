'use strict';

const mongoose = require('mongoose');
const { mongoUri } = require('./env');

async function connectDB() {
  mongoose.set('strictQuery', true);
  // Never log the URI itself — it may contain credentials.
  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`MongoDB connected (database: ${mongoose.connection.name})`);
  return mongoose.connection;
}

module.exports = connectDB;
