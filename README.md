# SwiftParcel — Courier Booking & Tracking System

A full-stack Courier Booking & Tracking System built with Node.js, Express, MongoDB (Mongoose), and React (Vite).

## Project Structure

- `backend/` — Express.js REST API (CommonJS)
- `frontend/` — React + Vite frontend

## Installation

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

## MongoDB & Environment Setup

1. Ensure MongoDB is running locally or provide a MongoDB Atlas connection string.
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_secret_key_here
   PORT=5000
   SEED_AGENT_NAME=SwiftParcel Agent
   SEED_AGENT_EMAIL=agent@swiftparcel.com
   SEED_AGENT_PASSWORD=Agent@123
   ```
3. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

## Seed Database

Run the idempotent seed script inside `backend/` to create demo courier hubs (including one nonoperational hub) and the demo agent account:

```bash
cd backend
npm run seed
```

Default seeded agent credentials (overridable via `.env`):
- Email: `agent@swiftparcel.com`
- Password: `Agent@123`

## Startup Commands

Start backend (port 5000):
```bash
cd backend
npm start
```

Start frontend (port 5173):
```bash
cd frontend
npm run dev
```

## Richardson Maturity Model (Level 2)

SwiftParcel's REST API is designed at **Richardson Maturity Model Level 2**:
- **Resource-based URLs**: Endpoints represent nouns and collections (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/my`), rather than RPC-style action verbs on a single endpoint.
- **Appropriate HTTP methods**: `GET` is used for safe reads (`/hubs`, `/parcels/my`), `POST` for creating resources and auth actions (`/parcels`, `/auth/register`, `/auth/login`), and `PATCH` for partial state updates (`/hubs/:id`, `/parcels/:id/cancel`, `/parcels/:id/status`).
- **Semantic HTTP status codes**: Responses use standard status codes such as `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, and `500 Internal Server Error`.
- **No HATEOAS (Level 3)**: Responses return clean JSON payloads without hypermedia `_links` navigation metadata, keeping the API straightforward for client consumption.

## Bundle Size Comparison

| Stage | Main JS Bundle Filename | Raw Size | Gzip Size |
| --- | --- | --- | --- |
| Before lazy loading | `dist/assets/index-CE5srnG6.js` | 274.54 kB | 86.14 kB |

