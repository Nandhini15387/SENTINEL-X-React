import express from 'express';
import cors from 'cors';
import { pathToFileURL } from 'node:url';
import { snapshot, state, record } from './engine.js';

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / non-browser requests (no Origin header)
      if (!origin) return callback(null, true);
      if (
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '16kb' }));

// Handle malformed JSON bodies cleanly
app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'SENTINEL-X API',
    mode: 'synthetic-demo',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/dashboard', (_req, res) => {
  res.json(snapshot());
});

app.get('/api/incidents', (_req, res) => {
  res.json(state.incidents);
});

app.post('/api/simulate-failure', (req, res) => {
  if (!req.body || req.body.approved !== true) {
    return res.status(403).json({ error: 'Explicit administrator approval is required.' });
  }
  if (state.failed) {
    return res.status(409).json({ error: 'Controlled failure simulation is already active.' });
  }

  state.failed = true;
  const incident = record('FAILURE INJECTION', false);

  return res.json({
    message: 'Controlled failure simulation activated.',
    incident,
    ...snapshot(),
  });
});

app.post('/api/recover', (req, res) => {
  if (!req.body || req.body.approved !== true) {
    return res.status(403).json({ error: 'Explicit administrator approval is required.' });
  }
  if (!state.failed) {
    return res.status(409).json({ error: 'There is no active simulated failure.' });
  }

  state.failed = false;
  const verified = !state.failed;
  const incident = record('RECOVERY', verified);

  return res.json({
    message: 'Controlled recovery completed and verified.',
    verified,
    incident,
    ...snapshot(),
  });
});

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled API error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const port = Number(process.env.PORT) || 4000;
const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun && process.env.VERCEL !== '1') {
  const server = app.listen(port, () => {
    console.log(`SENTINEL-X API listening on http://localhost:${port}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${port} is already in use. If SENTINEL-X backend is already running, reuse it or set PORT to another value.`
      );
      process.exit(1);
    }
    throw err;
  });
}

export default app;
