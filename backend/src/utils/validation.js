'use strict';

const mongoose = require('mongoose');
const { ApiError } = require('./errors');

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function requireValidId(id, label = 'Resource') {
  if (!isValidId(id)) throw new ApiError(404, `${label} not found`);
  return id;
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateImages(images) {
  if (images === undefined) return undefined;
  if (!Array.isArray(images)) throw new ApiError(400, 'images must be an array of URLs');
  const cleaned = images.map((image) => cleanString(image)).filter(Boolean);
  if (cleaned.length > 8) throw new ApiError(400, 'A listing can have at most 8 images');
  for (const image of cleaned) {
    if (!/^https?:\/\//i.test(image)) {
      throw new ApiError(400, 'Each image must be a valid http(s) URL');
    }
  }
  return cleaned;
}

function validatePrice(price) {
  const value = typeof price === 'string' && price.trim() !== '' ? Number(price) : price;
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    throw new ApiError(400, 'A valid price is required');
  }
  if (value < 0) throw new ApiError(400, 'Price cannot be negative');
  return value;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { isValidId, requireValidId, cleanString, validateImages, validatePrice, escapeRegExp };
