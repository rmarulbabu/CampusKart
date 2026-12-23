'use strict';

/**
 * Error type carrying an HTTP status code.
 * All API errors are serialised by the error middleware as:
 *   { "error": { "message": "..." } }
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

/** Wrap an async route handler so rejected promises reach the error middleware. */
function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = { ApiError, asyncHandler };
