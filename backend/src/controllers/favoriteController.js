'use strict';

const Listing = require('../models/Listing');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils/errors');
const { formatListing } = require('../utils/serializers');
const { requireValidId } = require('../utils/validation');

// GET /api/favorites  (auth)
const listFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    populate: { path: 'seller', select: 'name email college' },
  });
  const items = (user.favorites || [])
    .filter(Boolean) // drop references to listings that no longer exist
    .map(formatListing);
  res.json({ items });
});

// POST /api/favorites/:listingId  (auth) — toggle
const toggleFavorite = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  requireValidId(listingId, 'Listing');

  const listing = await Listing.findById(listingId).select('_id');
  if (!listing) throw new ApiError(404, 'Listing not found');

  const alreadyFavorited = (req.user.favorites || []).some(
    (id) => id.toString() === listingId.toString()
  );

  if (alreadyFavorited) {
    await User.updateOne({ _id: req.user._id }, { $pull: { favorites: listing._id } });
    return res.json({ favorited: false });
  }

  await User.updateOne({ _id: req.user._id }, { $addToSet: { favorites: listing._id } });
  return res.json({ favorited: true });
});

// DELETE /api/favorites/:listingId  (auth) — idempotent
const removeFavorite = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  requireValidId(listingId, 'Listing');
  await User.updateOne({ _id: req.user._id }, { $pull: { favorites: listingId } });
  res.json({ favorited: false });
});

module.exports = { listFavorites, toggleFavorite, removeFavorite };
