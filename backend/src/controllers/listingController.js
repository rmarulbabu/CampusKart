'use strict';

const Listing = require('../models/Listing');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils/errors');
const { formatListing } = require('../utils/serializers');
const {
  requireValidId,
  cleanString,
  validateImages,
  validatePrice,
  escapeRegExp,
} = require('../utils/validation');

const SELLER_POPULATE = { path: 'seller', select: 'name email college' };

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1, createdAt: -1 },
  'price-desc': { price: -1, createdAt: -1 },
};

/** Read + validate listing fields from a request body. */
function readListingFields(body, { partial = false, user } = {}) {
  const data = body || {};
  const fields = {};

  if (!partial || data.title !== undefined) {
    fields.title = cleanString(data.title);
    if (!fields.title) throw new ApiError(400, 'Title is required');
  }

  if (data.description !== undefined) fields.description = cleanString(data.description);
  else if (!partial) fields.description = '';

  if (!partial || data.price !== undefined) {
    if (data.price === undefined || data.price === null || data.price === '') {
      throw new ApiError(400, 'Price is required');
    }
    fields.price = validatePrice(data.price);
  }

  if (!partial || data.category !== undefined) {
    fields.category = cleanString(data.category).toLowerCase();
    if (!Listing.CATEGORIES.includes(fields.category)) {
      throw new ApiError(400, `Category must be one of: ${Listing.CATEGORIES.join(', ')}`);
    }
  }

  if (data.condition !== undefined) {
    fields.condition = cleanString(data.condition).toLowerCase();
    if (!Listing.CONDITIONS.includes(fields.condition)) {
      throw new ApiError(400, `Condition must be one of: ${Listing.CONDITIONS.join(', ')}`);
    }
  } else if (!partial) {
    fields.condition = 'good';
  }

  if (data.images !== undefined) fields.images = validateImages(data.images);
  else if (!partial) fields.images = [];

  if (data.college !== undefined) fields.college = cleanString(data.college);
  else if (!partial) fields.college = (user && user.college) || '';

  if (data.location !== undefined) fields.location = cleanString(data.location);
  else if (!partial) fields.location = '';

  return fields;
}

async function findListingOr404(id) {
  requireValidId(id, 'Listing');
  const listing = await Listing.findById(id).populate(SELLER_POPULATE);
  if (!listing) throw new ApiError(404, 'Listing not found');
  return listing;
}

function assertOwner(listing, user) {
  const sellerId = listing.seller && listing.seller._id ? listing.seller._id : listing.seller;
  if (!sellerId || sellerId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'You can only modify your own listings');
  }
}

// GET /api/listings?search=&category=&minPrice=&maxPrice=&sort=&page=&limit=
const listListings = asyncHandler(async (req, res) => {
  const filter = {};

  const search = cleanString(req.query.search);
  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const category = cleanString(req.query.category).toLowerCase();
  if (category && category !== 'all' && Listing.CATEGORIES.includes(category)) {
    filter.category = category;
  }

  // Optional extra filter; the browse endpoint returns sold listings too
  // (with their status) unless the client explicitly asks otherwise.
  const status = cleanString(req.query.status).toLowerCase();
  if (status && Listing.STATUSES.includes(status)) filter.status = status;

  const minPrice = Number(req.query.minPrice);
  const maxPrice = Number(req.query.maxPrice);
  if (req.query.minPrice !== undefined && req.query.minPrice !== '' && !Number.isNaN(minPrice)) {
    filter.price = { ...(filter.price || {}), $gte: minPrice };
  }
  if (req.query.maxPrice !== undefined && req.query.maxPrice !== '' && !Number.isNaN(maxPrice)) {
    filter.price = { ...(filter.price || {}), $lte: maxPrice };
  }

  const sort = SORTS[cleanString(req.query.sort)] || SORTS.newest;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

  const [total, listings] = await Promise.all([
    Listing.countDocuments(filter),
    Listing.find(filter)
      .populate(SELLER_POPULATE)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  res.json({
    items: listings.map(formatListing),
    total,
    page,
    pages: Math.ceil(total / limit),
  });
});

// GET /api/listings/mine  (auth) — must be routed before /:id
const listMine = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ seller: req.user._id })
    .populate(SELLER_POPULATE)
    .sort({ createdAt: -1 });
  res.json({ items: listings.map(formatListing) });
});

// GET /api/listings/:id
const getListing = asyncHandler(async (req, res) => {
  const listing = await findListingOr404(req.params.id);
  res.json({ listing: formatListing(listing) });
});

// POST /api/listings  (auth)
const createListing = asyncHandler(async (req, res) => {
  const fields = readListingFields(req.body, { user: req.user });
  const listing = await Listing.create({ ...fields, seller: req.user._id });
  await listing.populate(SELLER_POPULATE);
  res.status(201).json({ listing: formatListing(listing) });
});

// PUT /api/listings/:id  (owner only)
const updateListing = asyncHandler(async (req, res) => {
  const listing = await findListingOr404(req.params.id);
  assertOwner(listing, req.user);

  const fields = readListingFields(req.body, { partial: true, user: req.user });
  Object.assign(listing, fields);
  await listing.save();
  await listing.populate(SELLER_POPULATE);
  res.json({ listing: formatListing(listing) });
});

// DELETE /api/listings/:id  (owner only)
const deleteListing = asyncHandler(async (req, res) => {
  const listing = await findListingOr404(req.params.id);
  assertOwner(listing, req.user);

  const conversations = await Conversation.find({ listing: listing._id }).select('_id');
  const conversationIds = conversations.map((c) => c._id);
  if (conversationIds.length) {
    await Message.deleteMany({ conversation: { $in: conversationIds } });
    await Conversation.deleteMany({ _id: { $in: conversationIds } });
  }
  await User.updateMany({ favorites: listing._id }, { $pull: { favorites: listing._id } });
  await listing.deleteOne();

  res.json({ message: 'Listing deleted' });
});

// PATCH /api/listings/:id/status  (owner only)  { status: "available" | "sold" }
const updateStatus = asyncHandler(async (req, res) => {
  const status = cleanString(req.body && req.body.status).toLowerCase();
  if (!Listing.STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${Listing.STATUSES.join(', ')}`);
  }
  const listing = await findListingOr404(req.params.id);
  assertOwner(listing, req.user);

  listing.status = status;
  await listing.save();
  await listing.populate(SELLER_POPULATE);
  res.json({ listing: formatListing(listing) });
});

module.exports = {
  listListings,
  listMine,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  updateStatus,
};
