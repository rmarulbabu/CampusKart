'use strict';

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../config/env');
const { ApiError, asyncHandler } = require('../utils/errors');
const { formatUser } = require('../utils/serializers');
const { cleanString } = require('../utils/validation');

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, getJwtSecret(), { expiresIn: '7d' });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const name = cleanString(req.body && req.body.name);
  const email = cleanString(req.body && req.body.email).toLowerCase();
  const password = req.body && req.body.password;
  const college = cleanString(req.body && req.body.college);

  if (!name) throw new ApiError(400, 'Name is required');
  if (!email || !EMAIL_RE.test(email)) throw new ApiError(400, 'A valid email is required');
  if (typeof password !== 'string' || password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long');
  }

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(400, 'An account with this email already exists');

  const user = await User.create({ name, email, password, college });
  res.status(201).json({ user: formatUser(user), token: signToken(user) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const email = cleanString(req.body && req.body.email).toLowerCase();
  const password = req.body && req.body.password;

  if (!email || typeof password !== 'string' || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({ user: formatUser(user), token: signToken(user) });
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ user: formatUser(req.user) });
});

module.exports = { register, login, me };
