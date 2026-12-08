# SwiftParcel — Examination Screenshot & Evidence Guide (`24AIML003_SetA_Report.pdf`)

Start both servers before capturing evidence:
- **Backend**: `cd backend && npm start` (runs on `http://localhost:5000`)
- **Frontend (Dev)**: `cd frontend && npm run dev` (runs on `http://localhost:5173`)
- Import `SwiftParcel.postman_collection.json` into Postman.

---

## Screenshot 1: `MyParcelsPage` with `ParcelCard`s, Status Badges & Filter
- **Page**: `http://localhost:5173/my-parcels` (after logging in as a customer and booking at least 2 parcels, cancelling one so different status badges show).
- **Expected Output**: Personalized dashboard with summary cards, status filter dropdown (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), and `ParcelCard` grid.
- **Must Be Visible**:
  - `ParcelCard` items displaying `trackingId`, `destinationCity`, `weightKg`, `serviceType` (`EXPRESS` tag on express parcels), colored status pill badges, and `Cancel Parcel` button only on `booked` cards.
  - Status filter dropdown in the `Your Shipments` panel.

## Screenshot 2: Postman `POST /api/v1/parcels` Returning `201 Created`
- **Request**: `POST http://localhost:5000/api/v1/parcels`
- **Authorization**: Bearer Token (`{{customerToken}}` from `Login Customer`).
- **JSON Body**:
  ```json
  {
    "originHubId": "{{hubId}}",
    "destinationCity": "Pune",
    "weightKg": 2,
    "serviceType": "express"
  }
  ```
- **Expected Output**: `201 Created` with `success: true`, generated `trackingId` (`SP...`), `charge: 135`, and `status: "booked"`.
- **Must Be Visible**: Method/URL, `201 Created` status badge, response time, and JSON response body.

## Screenshot 3: Postman `400` or `409` Error Response (Task 4 Validation / Duplicate Key)
- **Request (Option A — 400 Validation)**: `POST http://localhost:5000/api/v1/parcels` with customer Bearer token and invalid weight:
  ```json
  {
    "originHubId": "{{hubId}}",
    "destinationCity": "Pune",
    "weightKg": 50,
    "serviceType": "express"
  }
  ```
- **Request (Option B — 409 Duplicate Email)**: `POST http://localhost:5000/api/v1/auth/register` twice with the same email.
- **Expected Output**: `400 Bad Request` (or `409 Conflict`) with `{ "success": false, "message": "..." }` and **no stack trace**.
- **Must Be Visible**: `400` / `409` status code and structured JSON error message.

## Screenshot 4: Production Build Output & Lazy-Loaded `AgentPanel` Chunk (Slow 3G)
- **Terminal Command**:
  ```bash
  cd frontend
  npm run build
  ```
- **Browser Preview Command** (to test production bundle locally):
  ```bash
  cd frontend
  npm run preview
  ```
- **Steps**:
  1. Screenshot the `npm run build` terminal output showing the separate `dist/assets/AgentPanel-*.js` chunk.
  2. Open the preview URL (`http://localhost:4173`) in Chrome → Open **DevTools → Network** tab → Set throttling to **Slow 3G** → Filter by **JS**.
  3. Log in as agent (`agent@swiftparcel.com` / your seeded password). Observe `"Loading Agent Panel..."` briefly and `AgentPanel-*.js` downloading only when `/agent` opens.
- **Must Be Visible**: Build output table with `AgentPanel-*.js`, plus DevTools Network tab showing **Slow 3G** and the separate `AgentPanel` JS request.

## Screenshot 5: Postman Headers Showing `X-Cache: MISS` Then `HIT`
- **Request**: `GET http://localhost:5000/api/v1/hubs` (Public, no auth needed).
- **Steps**:
  1. Send `GET /api/v1/hubs` once (after server start or after `PATCH /api/v1/hubs/{{hubId}}`) → open Postman **Headers** tab → screenshot `X-Cache: MISS` and response time.
  2. Immediately send `GET /api/v1/hubs` a second time → open **Headers** tab → screenshot `X-Cache: HIT` and faster response time.
- **Must Be Visible**: `X-Cache` response header (`MISS` vs `HIT`) and Postman response time in milliseconds.

## Screenshot 6: Backend Console Showing `POST /parcels` Logged Before `[NOTIFY] done`
- **Action**: Trigger `POST http://localhost:5000/api/v1/parcels` (via Postman or `BookParcelPage`) and wait 2–3 seconds.
- **Expected Terminal Output**:
  ```text
  [NOTIFY] start | 2026-12-08T... | trackingId=SP... | destination=Pune | email=...
  POST /api/v1/parcels 201 - 17ms
  [NOTIFY] done  | 2026-12-08T... | trackingId=SP... | SMS notification simulated
  ```
- **Must Be Visible**: `POST /api/v1/parcels 201` logged by `requestLogger` **before** `[NOTIFY] done` (~2 seconds later).

## Screenshot 7: MongoDB Compass / Atlas Showing Saved `Parcel` Document
- **Steps**:
  1. Open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017` (or your `MONGO_URI`).
  2. Open database `swiftparcel` → collection `Parcel`.
  3. Expand one saved parcel document.
- **Must Be Visible**: Collection name `Parcel`, `trackingId`, `customerId` (ObjectId), `originHubId` (ObjectId), `destinationCity`, `weightKg`, `serviceType`, `charge`, `status`, `createdAt`, and `updatedAt`.
