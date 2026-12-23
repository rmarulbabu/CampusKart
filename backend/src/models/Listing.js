'use strict';

const mongoose = require('mongoose');

const CATEGORIES = ['books', 'electronics', 'cycles', 'furniture', 'notes', 'clothing', 'other'];
const CONDITIONS = ['new', 'like-new', 'good', 'fair'];
const STATUSES = ['available', 'sold'];

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: `Category must be one of: ${CATEGORIES.join(', ')}` },
    },
    condition: {
      type: String,
      default: 'good',
      enum: { values: CONDITIONS, message: `Condition must be one of: ${CONDITIONS.join(', ')}` },
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (value) => Array.isArray(value) && value.length <= 8,
        message: 'A listing can have at most 8 images',
      },
    },
    college: { type: String, default: '', trim: true, maxlength: 120 },
    location: { type: String, default: '', trim: true, maxlength: 120 },
    status: {
      type: String,
      default: 'available',
      enum: { values: STATUSES, message: `Status must be one of: ${STATUSES.join(', ')}` },
    },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

listingSchema.index({ category: 1, createdAt: -1 });
listingSchema.index({ price: 1 });
listingSchema.index({ seller: 1, createdAt: -1 });

module.exports = mongoose.model('Listing', listingSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.CONDITIONS = CONDITIONS;
module.exports.STATUSES = STATUSES;
