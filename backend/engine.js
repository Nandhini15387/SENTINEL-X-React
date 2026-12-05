/**
 * SENTINEL-X Synthetic Telemetry, Threshold Anomaly & Controlled Recovery Engine.
 *
 * All telemetry values are synthetic demonstration readings.
 * No host OS processes, files, or services are inspected or modified.
 */

const state = {
  failed: false,
  incidents: [],
  history: [],
  startedAt: Date.now(),
  seq: 0,
};

const round = (n) => Math.round(n * 10) / 10;

function metrics() {
  const t = Date.now() / 1000;
  const cpu = state.failed ? 97 : round(28 + Math.sin(t / 8) * 8 + Math.random() * 5);
  const memory = state.failed ? 93 : round(46 + Math.sin(t / 13) * 4 + Math.random() * 3);
  const disk = round(51 + Math.sin(t / 50) * 1.5);

  return {
    cpu,
    memory,
    disk,
    processes: Math.round(145 + Math.random() * 18),
    service_status: state.failed ? 'UNHEALTHY' : 'HEALTHY',
    timestamp: new Date().toISOString(),
    response_time_ms: state.failed ? 2500 : round(90 + Math.random() * 55),
    telemetry_mode: 'SYNTHETIC_DEMO',
  };
}

function analyse(m) {
  const anomalies = [];

  if (m.cpu >= 85) {
    anomalies.push({
      metric: 'CPU Usage',
      value: m.cpu,
      severity: 'CRITICAL',
      message: 'CPU utilization is critically high (>= 85% threshold).',
    });
  } else if (m.cpu >= 75) {
    anomalies.push({
      metric: 'CPU Usage',
      value: m.cpu,
      severity: 'WARNING',
      message: 'CPU utilization is above normal (>= 75% threshold).',
    });
  }

  if (m.memory >= 90) {
    anomalies.push({
      metric: 'Memory Usage',
      value: m.memory,
      severity: 'CRITICAL',
      message: 'Memory utilization is critically high (>= 90% threshold).',
    });
  } else if (m.memory >= 80) {
    anomalies.push({
      metric: 'Memory Usage',
      value: m.memory,
      severity: 'WARNING',
      message: 'Memory utilization is elevated (>= 80% threshold).',
    });
  }

  if (m.disk >= 90) {
    anomalies.push({
      metric: 'Disk Usage',
      value: m.disk,
      severity: 'CRITICAL',
      message: 'Disk space is critically low (>= 90% threshold).',
    });
  } else if (m.disk >= 80) {
    anomalies.push({
      metric: 'Disk Usage',
      value: m.disk,
      severity: 'WARNING',
      message: 'Disk utilization is elevated (>= 80% threshold).',
    });
  }

  if (m.service_status === 'UNHEALTHY') {
    anomalies.push({
      metric: 'Cloud Test Service',
      value: 'UNHEALTHY',
      severity: 'CRITICAL',
      message: 'The controlled cloud test service is reporting an unhealthy state (HTTP 503).',
    });
  }

  return anomalies;
}

function snapshot() {
  const m = metrics();
  state.history.push(m);
  if (state.history.length > 30) {
    state.history.shift();
  }

  const anomalies = analyse(m);
  const critical = anomalies.some((a) => a.severity === 'CRITICAL');
  const rootCause = state.failed
    ? 'Remote cloud test service failure'
    : critical
      ? 'Elevated infrastructure resource utilization'
      : 'No infrastructure anomaly detected.';

  const severity = critical ? 'CRITICAL' : anomalies.length ? 'WARNING' : 'HEALTHY';

  return {
    metrics: m,
    anomalies,
    investigation: {
      root_cause: rootCause,
      severity,
      confidence: state.failed ? 100 : critical ? 91 : 100,
      evidence: state.failed
        ? [
            'Controlled failure simulation flag is active.',
            'Cloud test service health check is returning HTTP 503 (UNHEALTHY).',
            `Synthetic CPU (${m.cpu}%) and Memory (${m.memory}%) spiked under simulated load.`,
          ]
        : [
            `Synthetic CPU utilization: ${m.cpu}% (threshold: 75% warn / 85% crit).`,
            `Synthetic Memory utilization: ${m.memory}% (threshold: 80% warn / 90% crit).`,
            `Synthetic Disk utilization: ${m.disk}% (threshold: 80% warn / 90% crit).`,
          ],
      recommendation: state.failed
        ? 'Use the approval-gated recovery control to reset the controlled test service.'
        : 'Continue monitoring. Current synthetic readings are within configured thresholds.',
      analysis_method: 'Transparent threshold-based and multi-factor rule engine (no ML/LLM)',
    },
    history: state.history.slice(-12),
    cloud: {
      status: state.failed ? 'UNHEALTHY' : 'HEALTHY',
      http_status: state.failed ? 503 : 200,
      response_time_ms: m.response_time_ms,
    },
    incidents: state.incidents.slice(0, 20),
    simulation_active: state.failed,
    telemetry_mode: 'SYNTHETIC_DEMO',
  };
}

function record(action, verification) {
  state.seq += 1;
  const item = {
    id: `INC-${Date.now()}-${state.seq}`,
    timestamp: new Date().toISOString(),
    severity: action === 'RECOVERY' && verification ? 'RESOLVED' : 'CRITICAL',
    root_cause: 'Remote cloud test service failure',
    action,
    recovery_status: action === 'RECOVERY' ? 'SUCCESS' : 'SIMULATED',
    verification_status: verification ? 'VERIFIED' : 'NOT VERIFIED',
    incident_source: 'CLOUD',
  };

  state.incidents.unshift(item);
  if (state.incidents.length > 50) {
    state.incidents.length = 50;
  }

  return item;
}

export { state, snapshot, record };
