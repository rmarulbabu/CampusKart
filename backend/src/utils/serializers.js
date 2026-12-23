'use strict';

/**
 * Serialisers that produce the exact shapes promised in the API contract:
 * `id` (not `_id`) and snake_case `created_at` / `updated_at`.
 */

function idOf(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) return value._id.toString();
  return value.toString();
}

function formatUser(user) {
  if (!user) return null;
  return {
    id: idOf(user),
    name: user.name || '',
    email: user.email || '',
    college: user.college || '',
  };
}

function formatSeller(seller) {
  // Seller is populated in every listing query; fall back gracefully if it is not.
  if (seller && typeof seller === 'object' && seller.name !== undefined) {
    return formatUser(seller);
  }
  return { id: idOf(seller), name: '', email: '', college: '' };
}

function formatListing(listing) {
  return {
    id: idOf(listing),
    title: listing.title,
    description: listing.description || '',
    price: listing.price,
    category: listing.category,
    condition: listing.condition,
    images: listing.images || [],
    college: listing.college || '',
    location: listing.location || '',
    status: listing.status,
    seller: formatSeller(listing.seller),
    created_at: listing.createdAt,
    updated_at: listing.updatedAt,
  };
}

function formatMessage(message) {
  const sender =
    message.sender && typeof message.sender === 'object' && message.sender.name !== undefined
      ? { id: idOf(message.sender), name: message.sender.name || '' }
      : { id: idOf(message.sender), name: '' };
  return {
    id: idOf(message),
    sender,
    text: message.text,
    created_at: message.createdAt,
  };
}

/**
 * @param {object} conversation populated with listing, buyer and seller
 * @param {string} currentUserId used to work out who the "other" participant is
 */
function formatChat(conversation, currentUserId) {
  const buyerId = idOf(conversation.buyer);
  const sellerId = idOf(conversation.seller);
  const other =
    currentUserId && currentUserId.toString() === buyerId ? conversation.seller : conversation.buyer;
  const listing = conversation.listing;

  return {
    id: idOf(conversation),
    listing:
      listing && typeof listing === 'object' && listing.title !== undefined
        ? { id: idOf(listing), title: listing.title, images: listing.images || [] }
        : { id: idOf(listing), title: '', images: [] },
    otherUser:
      other && typeof other === 'object' && other.name !== undefined
        ? { id: idOf(other), name: other.name || '' }
        : { id: idOf(other), name: '' },
    buyer: { id: buyerId, name: (conversation.buyer && conversation.buyer.name) || '' },
    seller: { id: sellerId, name: (conversation.seller && conversation.seller.name) || '' },
    lastMessage: conversation.lastMessage || '',
    created_at: conversation.createdAt,
    updated_at: conversation.updatedAt,
  };
}

module.exports = { formatUser, formatListing, formatMessage, formatChat, idOf };
