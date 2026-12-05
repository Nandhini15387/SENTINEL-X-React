import assert from 'node:assert/strict';
import http from 'node:http';
import { state, snapshot, record } from './backend/engine.js';
import app from './backend/server.js';

// Reset engine state before running tests
function resetState() {
  state.failed = false;
  state.incidents.length = 0;
  state.history.length = 0;
  state.seq = 0;
}

// 1. Engine unit tests
resetState();
const healthy = snapshot();
assert.equal(healthy.cloud.status, 'HEALTHY');
assert.equal(healthy.anomalies.length, 0);
assert.equal(healthy.telemetry_mode, 'SYNTHETIC_DEMO');

state.failed = true;
const failed = snapshot();
assert.equal(failed.cloud.http_status, 503);
assert.equal(failed.investigation.severity, 'CRITICAL');

state.failed = false;
record('RECOVERY', true);
assert.equal(state.incidents.length, 1);
console.log('Engine unit tests passed.');

// 2. Express HTTP API integration tests
resetState();
const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

async function req(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

try {
  // TEST 3: GET /api/health
  const health = await req('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');

  // TEST 4: GET /api/dashboard
  const dash1 = await req('/api/dashboard');
  assert.equal(dash1.status, 200);
  assert.equal(dash1.body.cloud.status, 'HEALTHY');
  assert.equal(dash1.body.simulation_active, false);

  // TEST 5: GET /api/incidents
  const inc1 = await req('/api/incidents');
  assert.equal(inc1.status, 200);
  assert.deepEqual(inc1.body, []);

  // TEST 6: Failure simulation without approval is rejected
  const simDenied = await req('/api/simulate-failure', {
    method: 'POST',
    body: JSON.stringify({ approved: false }),
  });
  assert.equal(simDenied.status, 403);

  // TEST 7: Failure simulation with approval succeeds
  const simOk = await req('/api/simulate-failure', {
    method: 'POST',
    body: JSON.stringify({ approved: true }),
  });
  assert.equal(simOk.status, 200);
  assert.equal(simOk.body.simulation_active, true);
  assert.equal(simOk.body.incident.action, 'FAILURE INJECTION');

  // TEST 8: Dashboard displays the simulated failure
  const dashFailed = await req('/api/dashboard');
  assert.equal(dashFailed.status, 200);
  assert.equal(dashFailed.body.cloud.status, 'UNHEALTHY');
  assert.equal(dashFailed.body.cloud.http_status, 503);
  assert.equal(dashFailed.body.investigation.severity, 'CRITICAL');

  // TEST 9: Recovery without approval is rejected
  const recDenied = await req('/api/recover', {
    method: 'POST',
    body: JSON.stringify({ approved: false }),
  });
  assert.equal(recDenied.status, 403);

  // TEST 10 & 11: Recovery with approval succeeds and verifies
  const recOk = await req('/api/recover', {
    method: 'POST',
    body: JSON.stringify({ approved: true }),
  });
  assert.equal(recOk.status, 200);
  assert.equal(recOk.body.verified, true);
  assert.equal(recOk.body.simulation_active, false);
  assert.equal(recOk.body.incident.verification_status, 'VERIFIED');

  // TEST 12: Incident history updates correctly
  const inc2 = await req('/api/incidents');
  assert.equal(inc2.status, 200);
  assert.equal(inc2.body.length, 2);
  assert.equal(inc2.body[0].action, 'RECOVERY');
  assert.equal(inc2.body[1].action, 'FAILURE INJECTION');

  // Unknown API route returns JSON 404
  const notFound = await req('/api/does-not-exist');
  assert.equal(notFound.status, 404);

  console.log('All API integration tests passed.');
} finally {
  await new Promise((resolve) => server.close(resolve));
}
