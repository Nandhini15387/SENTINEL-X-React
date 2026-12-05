import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Cpu,
  HardDrive,
  HeartPulse,
  History,
  LockKeyhole,
  MemoryStick,
  RefreshCw,
  Shield,
  ShieldCheck,
  Workflow,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await response.text();
  let payload = {};
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error(
        response.ok
          ? 'Unexpected non-JSON response from API.'
          : `API returned ${response.status} (${response.statusText || 'error'}).`
      );
    }
  }
  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return payload;
};

const fmt = (t) => new Date(t).toLocaleTimeString();

const severityClass = (severity) => {
  if (severity === 'CRITICAL') return 'severity critical';
  if (severity === 'WARNING') return 'severity warning';
  return 'severity healthy';
};

function Stat({ icon: Icon, label, value, unit, sub, critical }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">
          <Icon size={17} />
        </span>
      </div>
      <div className="stat-value">
        {value}
        <small>{unit}</small>
      </div>
      <div className="stat-foot">
        <i className={critical ? 'dot red' : 'dot green'} />
        {sub}
      </div>
    </article>
  );
}

function Section({ id, number, title, desc, children, extra }) {
  return (
    <section id={id} className="panel-section">
      <div className="section-head">
        <div className="section-number">{number}</div>
        <div className="section-titles">
          <h2>{title}</h2>
          <p>{desc}</p>
        </div>
        {extra}
      </div>
      {children}
    </section>
  );
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Activity, live: true },
  { id: 'cloud', label: 'Cloud services', icon: Cloud },
  { id: 'anomalies', label: 'Anomaly intelligence', icon: AlertTriangle },
  { id: 'rca', label: 'Root cause analysis', icon: Workflow },
  { id: 'incidents', label: 'Incident archive', icon: History },
];

export default function App() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [approval, setApproval] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [activeNav, setActiveNav] = useState('overview');

  const refresh = async () => {
    try {
      const d = await api('/api/dashboard');
      setData(d);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, []);

  const run = async (path) => {
    if (!approval) {
      setNotice('Explicit administrator approval is required.');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      const d = await api(path, {
        method: 'POST',
        body: JSON.stringify({ approved: true }),
      });
      setNotice(d.message);
      setApproval(false);
      await refresh();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  };

  const navigateTo = (id) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const m = data?.metrics || {
    cpu: 0,
    memory: 0,
    disk: 0,
    processes: 0,
    response_time_ms: 0,
  };
  const chart = data?.history || [];
  const incidents = data?.incidents || [];
  const anomalies = data?.anomalies || [];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Shield size={22} />
          </div>
          <div>
            <b>
              SENTINEL<span>-X</span>
            </b>
            <small>INFRASTRUCTURE INTELLIGENCE</small>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Dashboard sections">
          {NAV_ITEMS.map(({ id, label, icon: Icon, live }) => (
            <button
              key={id}
              type="button"
              className={activeNav === id ? 'nav active' : 'nav'}
              onClick={() => navigateTo(id)}
            >
              <Icon size={17} /> {label}
              {live && <span className="nav-live">LIVE</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-box">
            <div className="secure-icon">
              <LockKeyhole size={16} />
            </div>
            <div>
              <b>CONTROLLED OPERATIONS</b>
              <small>Approval-gated recovery</small>
            </div>
            <span className="green-pip" />
          </div>
          <div className="profile">
            <div className="avatar">SX</div>
            <div>
              <b>Operations Console</b>
              <small>Administrator session</small>
            </div>
            <ChevronRight size={16} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="crumb">
            SYSTEMS <ChevronRight size={13} /> <b>OVERVIEW</b>
          </div>
          <div className="top-actions">
            <span className="live-status">
              <i /> MONITORING ACTIVE
            </span>
            <span className="top-date">
              {new Date().toLocaleDateString(undefined, {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <div className="avatar small">SX</div>
          </div>
        </header>

        <div className="content" id="overview">
          <div className="hero">
            <div>
              <div className="eyebrow">
                <span /> AUTONOMOUS OPERATIONS PLATFORM <span className="eyebrow-line" />
              </div>
              <h1>
                Infrastructure <em>Command.</em>
              </h1>
              <p>
                Observe synthetic operational telemetry, investigate threshold anomalies, and
                orchestrate controlled recovery.
              </p>
            </div>
            <div className="hero-right">
              <div className="hero-orbit">
                <ShieldCheck size={34} />
                <span />
              </div>
              <div>
                <b>DEFENCE POSTURE</b>
                <strong className={data?.simulation_active ? 'red-text' : ''}>
                  {data?.simulation_active ? 'INCIDENT ACTIVE' : 'NOMINAL'}
                </strong>
                <small>LAST SYNC {data ? fmt(data.metrics.timestamp) : '—'}</small>
              </div>
            </div>
          </div>

          {error && (
            <div className="notice error" role="alert">
              {error} — API connection unavailable. Start the backend with{' '}
              <code>npm run dev:server</code> or <code>npm run dev</code>.
            </div>
          )}

          <div className="section-kicker">
            <span>01</span> LIVE INFRASTRUCTURE TELEMETRY{' '}
            <span className="demo-tag">SYNTHETIC DEMO</span>
            <div />
          </div>
          <div className="stats-grid">
            <Stat
              icon={Cpu}
              label="CPU UTILIZATION"
              value={m.cpu}
              unit="%"
              sub="Synthetic resource telemetry"
              critical={m.cpu >= 85}
            />
            <Stat
              icon={MemoryStick}
              label="MEMORY PRESSURE"
              value={m.memory}
              unit="%"
              sub="Synthetic memory utilization"
              critical={m.memory >= 90}
            />
            <Stat
              icon={HardDrive}
              label="DISK CAPACITY"
              value={m.disk}
              unit="%"
              sub="Synthetic storage utilization"
              critical={m.disk >= 90}
            />
            <Stat
              icon={HeartPulse}
              label="SERVICE HEALTH"
              value={data?.cloud?.status || '—'}
              unit=""
              sub={`HTTP ${data?.cloud?.http_status || '—'} · ${m.response_time_ms} ms`}
              critical={data?.cloud?.status === 'UNHEALTHY'}
            />
          </div>

          <div className="two-col">
            <Section
              id="performance"
              number="02"
              title="Operational Performance"
              desc="SYNTHETIC RESOURCE UTILIZATION · RECENT TELEMETRY"
            >
              <div className="chart-card">
                <div className="chart-legend">
                  <span>
                    <i className="legend cpu" /> CPU
                  </span>
                  <span>
                    <i className="legend mem" /> MEMORY
                  </span>
                  <span className="chart-note">5-SECOND REFRESH</span>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chart}>
                      <defs>
                        <linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#b98b55" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#b98b55" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#26282d" strokeDasharray="3 5" vertical={false} />
                      <XAxis
                        dataKey="timestamp"
                        tickFormatter={(v) => fmt(v)}
                        tick={{ fill: '#777d87', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: '#777d87', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: '#111318',
                          border: '1px solid #393b42',
                          borderRadius: 8,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="cpu"
                        stroke="#c49a68"
                        fill="url(#cpuFill)"
                        strokeWidth={2}
                        name="CPU %"
                      />
                      <Area
                        type="monotone"
                        dataKey="memory"
                        stroke="#a9b0bc"
                        fill="transparent"
                        strokeWidth={1.7}
                        name="Memory %"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Section>

            <Section
              id="cloud"
              number="03"
              title="Cloud Service Intelligence"
              desc="CONTROLLED TEST SERVICE · HEALTH & RESPONSE"
            >
              <div className="cloud-card">
                <div className="cloud-status">
                  <div className="cloud-emblem">
                    <Cloud size={23} />
                  </div>
                  <div>
                    <small>DEPLOYED SERVICE STATUS</small>
                    <b className={data?.cloud?.status === 'UNHEALTHY' ? 'red-text' : 'green-text'}>
                      {data?.cloud?.status || 'CONNECTING'}
                    </b>
                  </div>
                  <span
                    className={
                      data?.cloud?.status === 'UNHEALTHY' ? 'status-pill danger' : 'status-pill'
                    }
                  >
                    {data?.cloud?.status === 'UNHEALTHY' ? 'DEGRADED' : 'OPERATIONAL'}
                  </span>
                </div>
                <div className="cloud-metrics">
                  <div>
                    <small>HTTP RESPONSE</small>
                    <b>{data?.cloud?.http_status || '—'}</b>
                  </div>
                  <div>
                    <small>RESPONSE TIME</small>
                    <b>
                      {m.response_time_ms}
                      <small> ms</small>
                    </b>
                  </div>
                  <div>
                    <small>PROCESS COUNT</small>
                    <b>{m.processes}</b>
                  </div>
                </div>
                <div className="cloud-foot">
                  <span>
                    <i className="dot green" /> HEALTH CHECK ENABLED
                  </span>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={refresh}
                    aria-label="Refresh telemetry"
                    title="Refresh telemetry"
                  >
                    <RefreshCw size={15} />
                  </button>
                </div>
              </div>
            </Section>
          </div>

          <Section
            id="anomalies"
            number="04"
            title="Threat & Anomaly Intelligence"
            desc="RULE-BASED EXCEPTIONS · SEVERITY CLASSIFICATION"
          >
            <div className="anomaly-box">
              {anomalies.length ? (
                anomalies.map((a, i) => (
                  <div className="anomaly-row" key={`${a.metric}-${i}`}>
                    <div className="anomaly-symbol">
                      <AlertTriangle size={17} />
                    </div>
                    <div className="anomaly-copy">
                      <b>{a.metric}</b>
                      <p>{a.message}</p>
                    </div>
                    <span className={severityClass(a.severity)}>{a.severity}</span>
                  </div>
                ))
              ) : (
                <div className="clear-state">
                  <CheckCircle2 size={20} />
                  <div>
                    <b>NO CURRENT ANOMALIES</b>
                    <p>Synthetic infrastructure conditions are within configured thresholds.</p>
                  </div>
                  <span className="severity healthy">HEALTHY</span>
                </div>
              )}
            </div>
          </Section>

          <Section
            id="rca"
            number="05"
            title="Root Cause Intelligence"
            desc="TRANSPARENT THRESHOLD & MULTI-FACTOR REASONING"
          >
            <div className="diagnostic">
              <div className="diagnostic-main">
                <small>LIKELY ROOT CAUSE</small>
                <h3>{data?.investigation?.root_cause || 'Collecting telemetry…'}</h3>
                <span className={severityClass(data?.investigation?.severity)}>
                  {data?.investigation?.severity || 'ANALYSING'}
                </span>
              </div>
              <div className="confidence">
                <b>
                  {data?.investigation?.confidence ?? '—'}
                  <small>%</small>
                </b>
                <span>CONFIDENCE</span>
              </div>
              <div className="evidence">
                <b>SUPPORTING EVIDENCE</b>
                {(data?.investigation?.evidence || []).map((e, i) => (
                  <p key={i}>
                    <i /> {e}
                  </p>
                ))}
              </div>
              <div className="recommendation">
                <Zap size={17} />
                <div>
                  <b>RECOMMENDED ACTION</b>
                  <p>{data?.investigation?.recommendation || 'Continue monitoring.'}</p>
                </div>
              </div>
              <div className="method-note">
                METHOD: {data?.investigation?.analysis_method || 'Transparent diagnostic engine'} ·
                Explainable threshold and trend reasoning; no trained ML model or LLM is claimed.
              </div>
            </div>
          </Section>

          <Section
            id="recovery"
            number="06"
            title="Controlled Recovery"
            desc="SIMULATED REMEDIATION · EXPLICIT ADMINISTRATOR APPROVAL"
          >
            <div className="recovery-panel">
              <div className="recovery-intro">
                <div className="recovery-icon">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <b>
                    {data?.simulation_active
                      ? 'SIMULATED INCIDENT IN PROGRESS'
                      : 'RECOVERY CONTROLS STANDBY'}
                  </b>
                  <p>
                    Actions affect only the in-memory demonstration service. No host processes,
                    files, or operating-system services are modified.
                  </p>
                </div>
              </div>
              <label className="approval">
                <input
                  type="checkbox"
                  checked={approval}
                  onChange={(e) => setApproval(e.target.checked)}
                />
                <span className="custom-check" />
                <span>
                  <b>I approve the controlled simulation action</b>
                  <small>Required before failure injection or recovery.</small>
                </span>
              </label>
              <div className="recovery-actions">
                <button
                  type="button"
                  className="btn danger-btn"
                  disabled={busy || data?.simulation_active}
                  onClick={() => run('/api/simulate-failure')}
                >
                  <Zap size={16} /> INJECT TEST FAILURE
                </button>
                <button
                  type="button"
                  className="btn primary-btn"
                  disabled={busy || !data?.simulation_active}
                  onClick={() => run('/api/recover')}
                >
                  <ShieldCheck size={16} /> AUTHORIZE RECOVERY
                </button>
              </div>
              {notice && (
                <div className="notice" role="status">
                  {notice}
                </div>
              )}
            </div>
          </Section>

          <Section
            id="incidents"
            number="07"
            title="Incident Intelligence Archive"
            desc="IN-MEMORY AUDIT TRAIL · RECOVERY OUTCOMES"
          >
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>INCIDENT ID</th>
                    <th>TIMESTAMP</th>
                    <th>SEVERITY</th>
                    <th>SOURCE</th>
                    <th>ROOT CAUSE</th>
                    <th>ACTION</th>
                    <th>RECOVERY</th>
                    <th>VERIFICATION</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.length ? (
                    incidents.map((i) => (
                      <tr key={i.id}>
                        <td>{i.id}</td>
                        <td>{new Date(i.timestamp).toLocaleString()}</td>
                        <td>
                          <span className={severityClass(i.severity)}>{i.severity}</span>
                        </td>
                        <td>
                          <span className="source-tag">{i.incident_source}</span>
                        </td>
                        <td>{i.root_cause}</td>
                        <td>{i.action}</td>
                        <td>{i.recovery_status}</td>
                        <td>
                          <span
                            className={
                              i.verification_status === 'VERIFIED' ? 'green-text' : 'red-text'
                            }
                          >
                            {i.verification_status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="empty-table">
                        No incidents recorded. Controlled test events will appear here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Section>

          <footer>
            <div className="footer-brand">
              SENTINEL<span>-X</span>
            </div>
            <span>PREDICT. DIAGNOSE. HEAL. LEARN.</span>
            <span>SYNTHETIC DEMO TELEMETRY · APPROVAL-GATED SIMULATION</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
