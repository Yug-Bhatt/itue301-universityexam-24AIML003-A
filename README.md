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

| Stage | Main JS Bundle Filename | Raw Size | Gzip Size | Separate Chunk |
| --- | --- | --- | --- | --- |
| Before lazy loading | `dist/assets/index-CE5srnG6.js` | 274.54 kB | 86.14 kB | None |
| After lazy loading | `dist/assets/index-BFYeW_cr.js` | 275.88 kB | 86.72 kB | `dist/assets/AgentPanel-OaDQF6zA.js` (0.73 kB / gzip 0.39 kB) |
| Final UI-enhanced build | `dist/assets/index-BycMenpB.js` | 283.50 kB | 88.30 kB | `dist/assets/AgentPanel-BfXvy2UY.js` (1.78 kB / gzip 0.66 kB) |

- **Main bundle difference**: `+1.34 kB` raw (`+0.58 kB` gzip) due to Vite's dynamic-import preload helper, while `AgentPanel` (`0.73 kB`) is split into a separate on-demand chunk.
- **How code splitting improves initial loading**: Customers visiting `/` or `/my-parcels` never download the `AgentPanel` chunk on initial load. Only authenticated agents navigating to `/agent` fetch `AgentPanel-OaDQF6zA.js` dynamically, keeping initial customer bundle parse/download smaller as the agent dashboard grows.

## Performance Optimization & Event-Driven Architecture

### 1. React.lazy and Suspense
- `AgentPanel` is loaded dynamically in `frontend/src/App.jsx` via `React.lazy(() => import('./pages/AgentPanel'))`.
- It is wrapped in `<Suspense fallback={<p>Loading Agent Panel...</p>}>` inside `<ProtectedRoute allowedRoles={['agent']}>`, ensuring unauthenticated or non-agent users are redirected before the chunk is loaded.

### 2. Server-Side Caching (`node-cache`)
- `backend/cache/hubCache.js` configures a `NodeCache` instance with a **60-second TTL** (`stdTTL: 60`) for `GET /api/v1/hubs` under the key `'allHubs'`.
- **Cache MISS**: Queries MongoDB, stores the result in `hubCache`, and sets response header `X-Cache: MISS`.
- **Cache HIT**: Returns cached hubs immediately without querying MongoDB and sets `X-Cache: HIT`.
- **Cache Invalidation**: `PATCH /api/v1/hubs/:id` calls `hubCache.del('allHubs')` after saving, so the next `GET /api/v1/hubs` returns `X-Cache: MISS` with fresh database data.
- `X-Cache` is exposed via CORS `exposedHeaders` in `backend/server.js`. Authenticated parcel routes are not cached.

#### Cache Response-Time Evidence (`GET /api/v1/hubs`)

| Request # | Cache MISS (ms) | Cache HIT (ms) |
| --- | --- | --- |
| 1 | 39.80 | 5.64 |
| 2 | 3.09 | 3.29 |
| 3 | 9.72 | 5.37 |
| **Average** | **17.54 ms** | **4.77 ms** |

Cache HITs averaged **4.77 ms** compared to **17.54 ms** for Cache MISSes (~3.7x faster) because serving the hub list from in-memory `node-cache` avoids MongoDB query round-trips and BSON deserialization.

### 3. Node.js EventEmitter (Asynchronous Notifications)
- `backend/events/parcelEvents.js` defines a custom `ParcelEventEmitter` class extending Node.js `EventEmitter` and exports a single shared instance.
- `backend/listeners/notificationListener.js` (registered once at startup in `backend/server.js`) listens for `'parcel-booked'` with `{ trackingId, destinationCity, email }`, logs `[NOTIFY] start` with an ISO timestamp, simulates a 2000ms SMS notification via `setTimeout`, and logs `[NOTIFY] done` inside `try/catch` blocks so listener errors never crash the server.
- After `POST /api/v1/parcels` saves the parcel and sends HTTP `201`, it emits `'parcel-booked'` so the API responds immediately without waiting for the 2-second notification.

### 4. Scaling Analysis (3 Load-Balanced Backend Instances)
If SwiftParcel runs 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (updating a hub on Instance A only invalidates Instance A's cache, leaving stale data on Instances B and C), and the in-process `EventEmitter` can drop or fail to coordinate background jobs if an instance restarts or scales down. To keep the API tier stateless, replace `node-cache` with a shared **Redis** cache (centralized TTL and invalidation) and replace the in-process `EventEmitter` with a persistent **message broker / job queue** (such as RabbitMQ or BullMQ on Redis) so background notifications are processed reliably across instances.

## Capturing Examination Evidence

1. **Lazy Loading & Bundle Split**:
   - Run `cd frontend && npm run build` and screenshot the terminal output showing the separate `AgentPanel-*.js` chunk.
   - Open `http://localhost:5173/` in Chrome DevTools (**Network** tab -> filter `JS`), sign in as `agent@swiftparcel.com` / `Agent@123`, and screenshot the network request fetching `AgentPanel` on `/agent`.
2. **Server-Side Caching (`X-Cache`)**:
   - In Postman, send `GET http://localhost:5000/api/v1/hubs` -> screenshot **Headers** tab showing `X-Cache: MISS`.
   - Immediately send `GET http://localhost:5000/api/v1/hubs` again -> screenshot **Headers** tab showing `X-Cache: HIT`.
   - Send `PATCH http://localhost:5000/api/v1/hubs/<hubId>` with the agent Bearer token, then send `GET http://localhost:5000/api/v1/hubs` -> screenshot `X-Cache: MISS`.
3. **EventEmitter Asynchronous Execution**:
   - In Postman, send `POST http://localhost:5000/api/v1/parcels` with a customer Bearer token and screenshot the `201 Created` response time (a few milliseconds).
   - Screenshot the backend terminal showing `[EventEmitter] Notification started...`, `POST /api/v1/parcels 201 - Xms`, and ~2 seconds later `[EventEmitter] Notification completed...`.

