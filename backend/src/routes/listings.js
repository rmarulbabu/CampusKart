'use strict';

const express = require('express');
const {
  listListings,
  listMine,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  updateStatus,
} = require('../controllers/listingController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', listListings);
// Must be defined before /:id so "mine" is not treated as a listing id.
router.get('/mine', requireAuth, listMine);
router.get('/:id', getListing);
router.post('/', requireAuth, createListing);
router.put('/:id', requireAuth, updateListing);
router.delete('/:id', requireAuth, deleteListing);
router.patch('/:id/status', requireAuth, updateStatus);

module.exports = router;
