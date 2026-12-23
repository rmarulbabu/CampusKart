'use strict';

const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Plain-text preview of the most recent message ('' when there is none yet).
    lastMessage: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true }
);

// One conversation per buyer per listing.
conversationSchema.index({ listing: 1, buyer: 1 }, { unique: true });
conversationSchema.index({ buyer: 1, updatedAt: -1 });
conversationSchema.index({ seller: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
