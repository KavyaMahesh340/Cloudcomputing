# COURTMATE – Find Your Player. Find Your Court. Play Your Game.

A cloud-based Tennis & Table Tennis platform for player matching, court discovery, simulated court reservations with concurrency control, and match management.

## Architecture

```
[ React + Vite + Tailwind + Leaflet (Vercel) ]
                     │
                     ▼  HTTPS / REST API (JWT)
[ Node.js + Express + Prisma ORM (Render / AWS) ]
                     │
                     ▼  PostgreSQL + Serializable Transactions
[ Supabase PostgreSQL (Cloud Database) ]
```

## Project Structure

- `backend/` — Express.js + TypeScript + Prisma ORM REST API
  - `prisma/schema.prisma` — 10 normalized tables (`Users`, `PlayerProfiles`, `Sports`, `Courts`, `CourtFacilities`, `CourtAvailability`, `CourtBookings`, `MatchRequests`, `Matches`, `Notifications`)
  - `prisma/seed.ts` — Initial sports, sample courts, admin user, and sample players
  - `src/routes/` — `auth.ts`, `profile.ts`, `players.ts`, `courts.ts`, `bookings.ts`, `matches.ts`, `notifications.ts`, `admin.ts`
- `frontend/` — React + TypeScript + Vite + Tailwind CSS + Leaflet
  - `src/pages/` — Landing, Login, Register, Forgot Password, Dashboard, Find Players, Find Courts, My Bookings, My Matches, Notifications, Profile, Settings, Admin

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Configure DATABASE_URL, DIRECT_URL, JWT_SECRET
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Set VITE_API_URL=http://localhost:5000/api
npm run dev
```

## API Documentation

- `GET /api/health` — Health check
- `POST /api/auth/register` — Register user & player profile
- `POST /api/auth/login` — Login & receive JWT
- `POST /api/auth/logout` — Logout
- `POST /api/auth/forgot-password` — Request password reset
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/profile/sports` — List Tennis & Table Tennis
- `PUT /api/profile/me` — Update player profile
- `GET /api/players` — Discover & filter players (ranked by sport, skill, location, availability)
- `GET /api/courts` — Discover & filter courts
- `GET /api/courts/:id/slots?date=YYYY-MM-DD` — Check available time slots
- `GET /api/bookings` — User booking history
- `POST /api/bookings` — Create simulated booking (uses `Serializable` transaction to prevent double booking)
- `PATCH /api/bookings/:id/cancel` — Cancel booking
- `GET /api/matches/requests` — List sent & received match requests
- `POST /api/matches/requests` — Send match request
- `PATCH /api/matches/requests/:id` — Accept, reject, or cancel request
- `GET /api/matches` — List user matches
- `POST /api/matches` — Schedule a match
- `PATCH /api/matches/:id/status` — Mark match completed or cancelled
- `GET /api/notifications` — List in-app notifications
- `PATCH /api/notifications/:id/read` — Mark notification read
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/report`, `POST /api/admin/courts`, `DELETE /api/admin/courts/:id`, `GET /api/admin/bookings`, `GET /api/admin/matches` — Admin endpoints

## Cloud Deployment

1. **Database (Supabase PostgreSQL):** Create a Supabase project, copy the pooled `DATABASE_URL` and `DIRECT_URL`, and run `npx prisma migrate deploy` + `npm run prisma:seed`.
2. **Backend (Render):** Deploy `backend/` as a Web Service with build command `npm install && npx prisma generate && npm run build` and start command `npm start`. Set `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, and `FRONTEND_URL`.
3. **Frontend (Vercel):** Deploy `frontend/` with root directory `frontend`, build command `npm run build`, output directory `dist`, and environment variable `VITE_API_URL` pointing to your Render backend URL.
