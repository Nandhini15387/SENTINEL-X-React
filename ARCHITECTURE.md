# SENTINEL-X Architecture

## Runtime layout

```text
Browser
  ├── Static React application (Vite build: /dist)
  └── /api/* requests
         └── Express API
               └── In-memory demonstration engine
```

The Vercel deployment is one project and one domain. Static assets are served from `dist`; the `/api/*` rewrite routes API requests to the Express serverless entrypoint (`api/[...path].js`). Local development uses Vite's `/api` proxy to the Express development server on port 4000.

## Request flow

1. React requests `GET /api/dashboard` immediately and every five seconds.
2. The engine creates synthetic resource readings, evaluates thresholds and returns a transparent diagnosis.
3. The UI displays metrics, anomaly severity, root-cause evidence, response latency, trend samples and incident records.
4. Failure injection/recovery requests require an explicit approval flag from the UI and are rejected by the API if it is absent.
5. The engine records a demonstration incident in process memory.

## Safety boundary

The web app cannot access a visitor's host operating system. It does not collect actual laptop telemetry. The simulated recovery only toggles an in-memory boolean. No OS service, process, file, container, deployment or remote production resource is modified.

## Production hardening required

- Replace in-memory state and incident history with a managed database and shared durable state.
- Add authentication, authorization and role-based approval controls.
- Add immutable audit events, rate limiting, request validation and security headers.
- If genuine host telemetry is required, build a separately installed read-only agent with authenticated outbound communication and explicit privacy controls.
- Add integration tests for the Vercel deployment and all recovery failure paths.
