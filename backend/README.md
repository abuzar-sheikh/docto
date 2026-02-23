# Docto Backend

Production-ready Node.js + Express + MongoDB API with JWT auth and role-based access.

## Setup

1. **Install dependencies**
   ```bash
   cd backend && npm install
   ```

2. **Environment**
   - Copy `.env.example` to `.env`
   - Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`

3. **Run**
   - Dev: `npm run dev`
   - Prod: `npm start`

## API base

- Base URL: `http://localhost:5000` (or your `PORT`)
- Prefix: `/api/v1`

## Auth (no token required)

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | `email, password, firstName, lastName [, role]` | Register (role: Patient \| Doctor) |
| POST | `/api/v1/auth/login` | `email, password` | Login; returns `accessToken`, sets `refreshToken` cookie |
| POST | `/api/v1/auth/refresh` | - or `refreshToken` in body | New access token using refresh cookie/body |
| POST | `/api/v1/auth/logout` | - | Clear refresh token and cookie |

## Protected routes (send `Authorization: Bearer <accessToken>` or cookie)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/users/me` | Any | Current user profile |
| PATCH | `/api/v1/users/me` | Any | Update profile; optional `avatar` file (multipart) |
| GET | `/api/v1/users` | Admin | List users (query: `role`, `page`, `limit`) |

## Roles

- **Patient** (default on register)
- **Doctor**
- **Admin** (create manually in DB for first admin)

## Health

- `GET /health` → `{ "success": true, "message": "OK" }`
