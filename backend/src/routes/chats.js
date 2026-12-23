'use strict';

const express = require('express');
const {
  listChats,
  createOrGetChat,
  listMessages,
  sendMessage,
} = require('../controllers/chatController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', listChats);
router.post('/', createOrGetChat);
router.get('/:id/messages', listMessages);
router.post('/:id/messages', sendMessage);

module.exports = router;
