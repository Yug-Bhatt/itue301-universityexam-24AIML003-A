# SwiftParcel — Concise Viva Preparation Guide

## 1. Project Architecture
- **Frontend (`frontend/`)**: React + Vite SPA using React Router (`BrowserRouter`), `AuthContext`, plain CSS with CSS variables, and `fetch` calls to `VITE_API_URL`.
- **Backend (`backend/`)**: Node.js + Express REST API (CommonJS) with Mongoose ODM connected to MongoDB, JWT auth, `node-cache`, and Node.js `EventEmitter`.

## 2. Important Files & Functions
- `backend/server.js`: Configures middleware order, registers `notificationListener`, connects MongoDB, starts Express on `PORT`.
- `backend/routes/`: `authRoutes.js`, `hubRoutes.js`, `parcelRoutes.js` handle the 8 `/api/v1` endpoints.
- `backend/middleware/`: `requestLogger.js`, `authGuard.js`, `authorize.js`, `validateParcel.js`, `errorHandler.js`.
- `frontend/src/App.jsx`: Defines routes (`/`, `/book`, `/my-parcels`, `/agent`) and lazy-loads `AgentPanel`.

## 3. React Hooks & Props
- **`useState`**: Manages local form inputs (`LoginPage`, `BookParcelPage`), parcel list/loading/error (`MyParcelsPage`), and auth state (`AuthContext`).
- **`useEffect`**: Fetches `GET /hubs` on mount (`BookParcelPage`) and `GET /parcels/my` on mount (`MyParcelsPage`).
- **`useContext`**: Reads `{ customer, token, role, login, logout }` from `AuthContext`.
- **Props (`ParcelCard`)**: Presentational component receiving `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel`. Calls `onCancel(trackingId)` without making API calls directly.

## 4. Controlled Inputs & Derived State
- **Controlled inputs**: Every form field (`originHubId`, `destinationCity`, `weightKg`, `serviceType`) has its value bound to `useState` and updated via `onChange`.
- **Derived state**:
  - In `BookParcelPage`, `estimatedCharge` is computed directly during render from `weightKg` and `serviceType` — not stored in separate `useState`, avoiding sync bugs.
  - In `MyParcelsPage`, `filteredParcels` is derived during render with `parcels.filter(...)` so changing the dropdown never triggers a new API request.

## 5. JWT Authentication
- On `POST /auth/login`, `bcrypt.compare()` verifies the password hash (`select('+password')`).
- `jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1h' })` issues a 1-hour token.
- `authGuard` reads `Authorization: Bearer <token>`, verifies it with `jwt.verify()`, and sets `req.user = { id, role }`. Missing/invalid/expired tokens return `401`.
- `authorize(...roles)` checks `roles.includes(req.user.role)` and returns `403` otherwise.

## 6. Middleware Execution Order
`requestLogger` → `cors()` & `express.json()` → `/api/v1/*` routers → `404` handler → `errorHandler`
- `requestLogger` runs first and uses `res.on('finish')` to log the final HTTP status code and elapsed time in ms.
- `404` and `errorHandler` run last so unmatched routes and `next(err)` errors always return structured `{ success: false, message }` JSON without stack traces.

## 7. REST API & Richardson Maturity Model (Level 2)
- **Level 2**: Uses **resource-based URLs** (`/hubs`, `/parcels`, `/parcels/my`), **proper HTTP methods** (`GET`, `POST`, `PATCH`), and **semantic status codes** (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

## 8. MongoDB Schemas & Compound Index
- Exact collections: `Customer`, `Hub`, `Parcel`, all with `{ timestamps: true }`.
- Validation: `email` unique + lowercase, `password` `select: false`, `pincode` 6-digit regex `/^\d{6}$/`, `weightKg` min `0.1` max `30`, enums on `role`, `serviceType`, and `status`.
- **Compound index**: `{ customerId: 1, createdAt: -1 }` on `Parcel` optimizes `GET /parcels/my` (filtering by `customerId` and sorting newest first).

## 9. Parcel Charge Calculation
- Computed on the server (ignoring any client-sent charge):
  $$\text{charge} = \text{Math.round}((50 + 20 \times \text{weightKg}) \times (\text{serviceType} === \text{'express'} \ ? \ 1.5 : 1))$$
- Example: 2 kg express = `Math.round((50 + 40) * 1.5) = ₹135`.

## 10. Status Transition & Cancellation Rules
- **Cancel (`PATCH /parcels/:id/cancel`)**: Verifies `parcel.customerId === req.user.id` (`403` if not owner) and allows cancel only when `status === 'booked'` (`400` otherwise).
- **Status (`PATCH /parcels/:id/status`)**: Agent-only forward-only flow `booked` → `in-transit` → `out-for-delivery` → `delivered`. Skipped or backward moves return `400`.

## 11. `React.lazy` & `Suspense`
- `const AgentPanel = React.lazy(() => import('./pages/AgentPanel'))` splits `AgentPanel` into a separate JS chunk.
- `<Suspense fallback={...}>` renders `"Loading Agent Panel..."` while the chunk downloads, only when an authenticated `agent` visits `/agent`.

## 12. Cache TTL & Invalidation
- `node-cache` (`stdTTL: 60`) caches `GET /api/v1/hubs` under `'allHubs'`.
- First request hits MongoDB (`X-Cache: MISS`); subsequent requests within 60s return cached data (`X-Cache: HIT`).
- `PATCH /api/v1/hubs/:id` calls `hubCache.del('allHubs')` so the next `GET /hubs` fetches fresh data (`X-Cache: MISS`).

## 13. `EventEmitter` & Asynchronous Execution
- `ParcelEventEmitter` extends `EventEmitter` in `events/parcelEvents.js`.
- `POST /parcels` sends `201 Created` first, then emits `'parcel-booked'`.
- `notificationListener.js` logs `[NOTIFY] start`, simulates a 2s SMS via `setTimeout`, and logs `[NOTIFY] done` asynchronously without blocking the API response.

## 14. Actual Performance Measurements
- **Bundle split**:
  - Before lazy loading: `dist/assets/index-CE5srnG6.js` (`274.54 kB`, gzip `86.14 kB`)
  - After lazy loading: `dist/assets/index-BFYeW_cr.js` (`275.88 kB`) + separate `dist/assets/AgentPanel-OaDQF6zA.js` (`0.73 kB`)
  - Final UI-enhanced build: `dist/assets/index-Dorutahz.js` (`289.36 kB`, gzip `89.24 kB`) + `dist/assets/AgentPanel-ClVPF6m_.js` (`1.86 kB`, gzip `0.68 kB`)
- **Cache timings (`GET /api/v1/hubs`)**:
  - Average MISS: `17.54 ms` (`39.80`, `3.09`, `9.72 ms`)
  - Average HIT: `4.77 ms` (`5.64`, `3.29`, `5.37 ms`)
