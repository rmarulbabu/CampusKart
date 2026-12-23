# CampusKart 🛒


**Live demo:** https://campuskart-omega-cyan.vercel.app (API: https://campuskart-api-8jzu.onrender.com/health)

Demo login: `arul@campus.edu` / `demo1234`

**Buy & sell on campus.** A full-stack marketplace built for college students to buy and sell books, cycles, electronics, furniture, notes, and more — within their own campus community.

<!-- Screenshots: add screenshots here, e.g. ![Home](docs/screenshot-home.png) -->

## Features

- **Auth** — Register/login with JWT, bcrypt-hashed passwords, protected routes
- **Listings** — Create, edit, delete, and mark items as sold (owner-only)
- **Search & filters** — Text search, category, price range, sort by newest/price, pagination
- **Categories** — Books, Electronics, Cycles, Furniture, Notes, Clothing, Other
- **Favorites** — Save listings you're interested in
- **Chat** — Message sellers directly about a listing (conversation list + thread)
- **Premium dark UI** — Deep charcoal with electric blue / purple / cyan accents, fully responsive
- **INR pricing** — Indian number formatting (₹1,500)

## Tech Stack

| Layer    | Technology                                             |
| -------- | ------------------------------------------------------ |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios      |
| Backend  | Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs    |
| Database | MongoDB Atlas (or local MongoDB)                       |
| Hosting  | Vercel (frontend) + Render (backend) + MongoDB Atlas   |

## Project Structure

```
campuskart/
├── frontend/          # React + Vite + Tailwind app
│   └── src/
│       ├── pages/     # Home, Browse, ListingDetail, Sell, MyListings,
│       │              # Favorites, Chats, ChatThread, Login, Register
│       ├── components/# Navbar, Footer, ListingCard, ProtectedRoute, ...
│       ├── context/   # AuthContext, ToastContext
│       └── lib/       # API client, formatting helpers, constants
└── backend/           # Express + Mongoose API
    └── src/
        ├── models/    # User, Listing, Conversation, Message
        ├── routes/    # auth, listings, favorites, chats
        ├── controllers/
        ├── middleware/# JWT auth, error handling
        └── scripts/   # seed.js (demo data)
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run seed           # optional: demo users + 12 sample listings
npm run dev            # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm run dev            # http://localhost:5173
```

### Demo accounts (after seeding)

| Email              | Password  |
| ------------------ | --------- |
| arul@campus.edu    | demo1234  |
| priya@campus.edu   | demo1234  |
| meera@campus.edu   | demo1234  |
| karthik@campus.edu | demo1234  |

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Description                                              |
| -------------- | -------------------------------------------------------- |
| `PORT`         | API port (default `5000`)                                |
| `NODE_ENV`     | `development` or `production`                            |
| `MONGODB_URI`  | MongoDB connection string                                |
| `JWT_SECRET`   | Long random secret (required, min 16 chars in production)|
| `CORS_ORIGINS` | Comma-separated allowed origins                          |

### Frontend (`frontend/.env`)

| Variable       | Description                                   |
| -------------- | --------------------------------------------- |
| `VITE_API_URL` | Backend API base, e.g. `http://localhost:5000/api` |

## API Overview

| Method | Endpoint                    | Description                     |
| ------ | --------------------------- | ------------------------------- |
| GET    | `/health`                   | Health check                    |
| POST   | `/api/auth/register`        | Create account                  |
| POST   | `/api/auth/login`           | Login                           |
| GET    | `/api/auth/me`              | Current user                    |
| GET    | `/api/listings`             | Search/filter/sort/paginate     |
| GET    | `/api/listings/:id`         | Listing detail                  |
| POST   | `/api/listings`             | Create listing (auth)           |
| PUT    | `/api/listings/:id`         | Edit listing (owner)            |
| DELETE | `/api/listings/:id`         | Delete listing (owner)          |
| PATCH  | `/api/listings/:id/status`  | Mark sold/available (owner)     |
| GET    | `/api/listings/mine`        | My listings (auth)              |
| GET    | `/api/favorites`            | My favorites (auth)             |
| POST   | `/api/favorites/:listingId` | Toggle favorite (auth)          |
| GET    | `/api/chats`                | My conversations (auth)         |
| POST   | `/api/chats`                | Start chat with seller (auth)   |
| GET    | `/api/chats/:id/messages`   | Chat messages (auth)            |
| POST   | `/api/chats/:id/messages`   | Send message (auth)             |

## Deployment

1. **Database** — Create a free MongoDB Atlas cluster, add a database user, and allow network access (`0.0.0.0/0` for Render free tier).
2. **Backend (Render)** — New Web Service from this repo, root directory `backend`, build `npm install`, start `npm start`. Set `NODE_ENV=production`, `MONGODB_URI`, a strong `JWT_SECRET`, and `CORS_ORIGINS=https://<your-frontend>.vercel.app`. Run the seed once against Atlas if you want demo data.
3. **Frontend (Vercel)** — Import the repo, root directory `frontend`, framework preset Vite. Set `VITE_API_URL=https://<your-backend>.onrender.com/api` and deploy.
4. Update the backend `CORS_ORIGINS` with the final Vercel URL and redeploy.

> Note: Render's free tier sleeps when idle, so the first request after a break can take ~50 seconds.

## Author

**Arul Babu** — Computer Science Engineering student, Coimbatore, Tamil Nadu, India.
GitHub: [@rmarulbabu](https://github.com/rmarulbabu)
