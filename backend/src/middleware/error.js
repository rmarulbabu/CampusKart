'use strict';

const { ApiError } = require('../utils/errors');
const { isProduction } = require('../config/env');

function notFound(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = 'Internal server error';

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  } else if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message =
      field === 'email'
        ? 'An account with this email already exists'
        : 'A record with these details already exists';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  } else if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    statusCode = 400;
    message = 'Request body must be valid JSON';
  } else if (err.type === 'entity.too.large') {
    statusCode = 400;
    message = 'Request body is too large';
  }

  if (statusCode >= 500) {
    console.error(err);
    if (!isProduction && err.message) message = err.message;
  }

  res.status(statusCode).json({ error: { message } });
}

module.exports = { notFound, errorHandler };
