'use strict';

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../config/env');
const { ApiError, asyncHandler } = require('../utils/errors');

/** Require a valid `Authorization: Bearer <token>` header. Sets req.user. */
const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Authentication required');
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret());
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await User.findById(payload.sub || payload.id);
  if (!user) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  req.user = user;
  return next();
});

module.exports = { requireAuth };
