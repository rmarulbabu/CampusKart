'use strict';

const express = require('express');
const {
  listFavorites,
  toggleFavorite,
  removeFavorite,
} = require('../controllers/favoriteController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', listFavorites);
router.post('/:listingId', toggleFavorite); // toggle: returns { favorited: boolean }
router.delete('/:listingId', removeFavorite);

module.exports = router;
