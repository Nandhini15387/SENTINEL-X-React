<<<<<<< HEAD
# SENTINEL-X — React + Vite + Node.js + Express

A single-domain SENTINEL-X web application with a React/Vite static frontend and an Express API. The original Python/Streamlit and Flask runtime have been replaced in this package by JavaScript implementations of the dashboard and controlled demonstration workflows.

## Technology stack

- **React 18** — component-based dashboard UI.
- **Vite 6** — frontend development server and static production build.
- **Node.js** — JavaScript backend runtime.
- **Express 4** — REST API for telemetry snapshots, anomaly evaluation, controlled failure simulation, recovery and incident records.
- **Recharts** — resource trend charts.
- **Lucide React** — interface icons.
- **CSS3** — responsive Obsidian Authority-inspired dark interface.
- **Vercel** — static frontend hosting and serverless API deployment.

## Important behavior and limitations

- Browser applications cannot read the host computer's CPU, RAM, disk, process list or operating-system services. The metrics in this web edition are **synthetic demonstration telemetry**, not measurements from the visitor's laptop. A separately installed, authenticated, read-only local agent would be needed for genuine device telemetry.
- Failure injection and recovery only change an in-memory demonstration flag. They do not stop, restart, modify or repair any real process, file, machine, container or cloud service.
- Both control endpoints require `{"approved": true}` in the request body. The UI also requires the administrator to check the approval box.
- Detection and diagnosis are transparent threshold-based and multi-factor rules. This project does not claim to contain a trained machine-learning model or LLM.
- Incident history and simulation state are in-memory in this starter package. Local development retains them while the Node process runs. Vercel serverless instances are ephemeral and may scale independently, so state/history can reset or differ between invocations. **Add a managed persistent database and durable shared state before relying on production incident history or coordinated recovery.**
- The API has no user authentication/authorization system in this starter. Do not expose control endpoints to untrusted users in production. Add identity-based authentication, role checks, CSRF/rate limiting as appropriate, and persistent audit logging before real operational use.

## Project structure

```text
SENTINEL-X-React/
├── api/
│   └── index.js              # Vercel serverless Express entrypoint
├── backend/
│   ├── engine.js             # telemetry demo, anomaly and diagnosis logic
│   └── server.js             # Express API
├── frontend/
│   └── src/
│       ├── App.jsx           # dashboard
│       ├── main.jsx
│       └── style.css         # responsive dark premium UI
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── .env.example
```

## Run locally (Windows PowerShell)

Install Node.js 20 or later. Open PowerShell in the extracted project folder and run:

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Express API runs at `http://localhost:4000`; Vite proxies `/api` requests to it.

To run only the backend:

```powershell
npm run dev:server
```

To create a production frontend build:

```powershell
npm run build
```

The generated static website is in `dist/`.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | API liveness check |
| GET | `/api/dashboard` | Current synthetic telemetry, anomalies, diagnosis, trend samples and recent incidents |
| GET | `/api/incidents` | Recent in-memory incident records |
| POST | `/api/simulate-failure` | Activate controlled demo failure; requires `{ "approved": true }` |
| POST | `/api/recover` | Clear controlled demo failure; requires `{ "approved": true }` |

Example:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/simulate-failure -ContentType 'application/json' -Body '{"approved":true}'
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/recover -ContentType 'application/json' -Body '{"approved":true}'
```

## Deploy to Vercel

1. Push this project folder's contents to a **new or dedicated GitHub repository**. Do not upload `node_modules` or `.env`.
2. In Vercel choose **Add New → Project**, import that repository.
3. Set the project root directory to `./`.
4. Vercel should use the included `vercel.json`. Build command: `npm run build`; output directory: `dist`.
5. Deploy. The static React site is served from `dist`, and `/api/*` is routed to the Express serverless entrypoint in `api/[...path].js`.
6. Test `/api/health` and the dashboard URL.

No external service binding is required in this single-project arrangement. The Express API and static frontend are deployed together under one Vercel project/domain.

## Replacing the original Python edition

This package is a JavaScript migration starter based on the supplied source and feature set. It recreates the main dashboard sections and the core threshold/diagnostic and controlled recovery demonstration. It is **not a byte-for-byte or feature-complete port** of every Streamlit behavior. The original project should be retained as a reference until all required workflows, persistent storage, authentication, and any genuine telemetry agent have been separately implemented and tested.
=======
# SENTINEL-X-React
>>>>>>> a9fe700dda8ebb3b96da62918a982bf23ab2ced3
