'use strict';

const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Listing = require('../models/Listing');
const { ApiError, asyncHandler } = require('../utils/errors');
const { formatChat, formatMessage } = require('../utils/serializers');
const { requireValidId, cleanString } = require('../utils/validation');

const CHAT_POPULATE = [
  { path: 'listing', select: 'title images' },
  { path: 'buyer', select: 'name email college' },
  { path: 'seller', select: 'name email college' },
];

async function populateChat(conversation) {
  await conversation.populate(CHAT_POPULATE);
  return conversation;
}

async function findConversationOr404(id) {
  requireValidId(id, 'Chat');
  const conversation = await Conversation.findById(id);
  if (!conversation) throw new ApiError(404, 'Chat not found');
  return conversation;
}

function assertParticipant(conversation, user) {
  const userId = user._id.toString();
  if (conversation.buyer.toString() !== userId && conversation.seller.toString() !== userId) {
    throw new ApiError(403, 'You are not a participant in this chat');
  }
}

async function addMessage(conversation, senderId, text) {
  const message = await Message.create({
    conversation: conversation._id,
    sender: senderId,
    text,
  });
  conversation.lastMessage = text;
  await conversation.save(); // also bumps updatedAt, so the chat sorts to the top
  await message.populate({ path: 'sender', select: 'name' });
  return message;
}

// GET /api/chats  (auth)
const listChats = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    $or: [{ buyer: req.user._id }, { seller: req.user._id }],
  })
    .populate(CHAT_POPULATE)
    .sort({ updatedAt: -1 });

  res.json({ items: conversations.map((c) => formatChat(c, req.user._id)) });
});

// POST /api/chats  (auth)  { listingId, message? }
const createOrGetChat = asyncHandler(async (req, res) => {
  const listingId = req.body && req.body.listingId;
  const messageText = cleanString(req.body && req.body.message);

  if (!listingId) throw new ApiError(400, 'listingId is required');
  requireValidId(listingId, 'Listing');
  if (messageText.length > 2000) throw new ApiError(400, 'Message is too long');

  const listing = await Listing.findById(listingId);
  if (!listing) throw new ApiError(404, 'Listing not found');
  if (listing.seller.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot chat about your own listing');
  }

  let conversation = await Conversation.findOne({ listing: listing._id, buyer: req.user._id });
  let created = false;
  if (!conversation) {
    conversation = await Conversation.create({
      listing: listing._id,
      buyer: req.user._id,
      seller: listing.seller,
      lastMessage: '',
    });
    created = true;
  }

  if (messageText) {
    await addMessage(conversation, req.user._id, messageText);
  }

  await populateChat(conversation);
  res.status(created ? 201 : 200).json({ chat: formatChat(conversation, req.user._id) });
});

// GET /api/chats/:id/messages  (auth, participant only)
const listMessages = asyncHandler(async (req, res) => {
  const conversation = await findConversationOr404(req.params.id);
  assertParticipant(conversation, req.user);

  const messages = await Message.find({ conversation: conversation._id })
    .populate({ path: 'sender', select: 'name' })
    .sort({ createdAt: 1 })
    .limit(500);

  await populateChat(conversation);
  res.json({
    items: messages.map(formatMessage),
    chat: formatChat(conversation, req.user._id),
  });
});

// POST /api/chats/:id/messages  (auth, participant only)  { text }
const sendMessage = asyncHandler(async (req, res) => {
  const text = cleanString(req.body && req.body.text);
  if (!text) throw new ApiError(400, 'Message text is required');
  if (text.length > 2000) throw new ApiError(400, 'Message is too long');

  const conversation = await findConversationOr404(req.params.id);
  assertParticipant(conversation, req.user);

  const message = await addMessage(conversation, req.user._id, text);
  res.status(201).json({ message: formatMessage(message) });
});

module.exports = { listChats, createOrGetChat, listMessages, sendMessage };
