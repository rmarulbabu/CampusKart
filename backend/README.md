# CampusKart — Backend

Node + Express + MongoDB (Mongoose) API for the CampusKart college student
buy/sell marketplace. CommonJS, JWT auth, bcryptjs password hashing.

## Run locally

```bash
npm install
cp .env.example .env   # fill in your own values
npm run seed           # optional: demo users + sample listings (clears the DB)
npm run dev            # node --watch server.js
# or: npm start
```

Environment variables (see `.env.example`): `PORT` (default `5000`),
`NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS`
(comma-separated, default `http://localhost:5173`).

In production (`NODE_ENV=production`) the server refuses to start if
`JWT_SECRET` is missing, shorter than 16 characters, or still a placeholder,
or if `MONGODB_URI` is unset.

## Demo accounts (after `npm run seed`)

Password for all demo accounts: `demo1234` (local development only).

- `arul@campus.edu`
- `priya@campus.edu`
- `meera@campus.edu`
- `karthik@campus.edu`

## API

Base path `/api`. Authenticated routes need `Authorization: Bearer <token>`.

| Method | Route | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/health` (also `/api/health`) | – | `{ status: "ok", app: "CampusKart" }` |
| POST | `/api/auth/register` | – | `{ name, email, password, college? }` → `201 { user, token }` |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ user, token }` |
| GET | `/api/auth/me` | ✓ | `{ user }` |
| GET | `/api/listings` | – | `?search=&category=&minPrice=&maxPrice=&sort=newest\|price-asc\|price-desc&page=&limit=` → `{ items, total, page, pages }` |
| GET | `/api/listings/mine` | ✓ | `{ items }` |
| GET | `/api/listings/:id` | – | `{ listing }` |
| POST | `/api/listings` | ✓ | `{ title, description, price, category, condition, images, college, location }` → `201 { listing }` |
| PUT | `/api/listings/:id` | owner | partial update → `{ listing }` |
| DELETE | `/api/listings/:id` | owner | also removes its chats and favorite references |
| PATCH | `/api/listings/:id/status` | owner | `{ status: "available" \| "sold" }` → `{ listing }` |
| GET | `/api/favorites` | ✓ | `{ items }` |
| POST | `/api/favorites/:listingId` | ✓ | toggle → `{ favorited: boolean }` |
| DELETE | `/api/favorites/:listingId` | ✓ | `{ favorited: false }` |
| GET | `/api/chats` | ✓ | `{ items: [{ id, listing, otherUser, lastMessage, updated_at }] }` |
| POST | `/api/chats` | ✓ | `{ listingId, message? }` → `{ chat }` (201 if newly created, 200 if it already existed; cannot chat on your own listing) |
| GET | `/api/chats/:id/messages` | participant | `{ items, chat }` |
| POST | `/api/chats/:id/messages` | participant | `{ text }` → `201 { message }` |

Categories: `books, electronics, cycles, furniture, notes, clothing, other`.
Conditions: `new, like-new, good, fair`. Listing status: `available, sold`.

### Errors

All errors use one shape, with `400` validation, `401` auth, `403`
not-owner/not-participant and `404` not-found status codes:

```json
{ "error": { "message": "Listing not found" } }
```
