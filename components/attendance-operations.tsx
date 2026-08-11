"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui";
import { employeeEnrollments, integrationErrors, liveAttendanceEvents } from "@/lib/attendance-demo-data";

export function LiveMonitor() {
  const [branch, setBranch] = useState("All branches");
  const [method, setMethod] = useState("All methods");
  const [query, setQuery] = useState("");
  const events = useMemo(() => liveAttendanceEvents.filter((event) =>
    (branch === "All branches" || event.branch === branch) &&
    (method === "All methods" || event.method === method) &&
    `${event.employee} ${event.employeeId} ${event.device} ${event.department}`.toLowerCase().includes(query.toLowerCase())), [branch, method, query]);

  return <section className="panel live-monitor-panel">
    <div className="live-monitor-head"><div><span className="live-pill"><i /> Receiving events</span><strong>Last central sync 11:38:04 AM</strong></div><span>184 raw · 181 processed · 3 pending</span></div>
    <div className="attendance-toolbar">
      <div className="table-search"><span>⌕</span><input aria-label="Search live attendance" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Employee, ID, department or device" /></div>
      <select aria-label="Filter live branch" value={branch} onChange={(event) => setBranch(event.target.value)}><option>All branches</option>{[...new Set(liveAttendanceEvents.map((event) => event.branch))].map((name) => <option key={name}>{name}</option>)}</select>
      <select aria-label="Filter authentication method" value={method} onChange={(event) => setMethod(event.target.value)}><option>All methods</option><option>Face</option><option>Fingerprint</option><option>Card</option><option>PIN</option></select>
      <button className="button button-secondary" type="button">11 Aug · All times</button>
    </div>
    <div className="event-stream" role="feed" aria-label="Recent attendance events">
      {events.map((event) => <article className={event.result === "Unmatched" ? "event-card event-unmatched" : "event-card"} key={event.id}>
        <time>{event.time}</time><span className="avatar avatar-small">{event.initials}</span>
        <div className="event-person"><strong>{event.employee}</strong><span>{event.employeeId} · {event.department}</span></div>
        <div className="event-place"><strong>{event.branch}</strong><span>{event.device}</span></div>
        {event.homeBranch !== "—" && event.homeBranch !== event.branch && <Badge tone="warning">Cross-branch</Badge>}
        <Badge tone="info">{event.method.toUpperCase()}</Badge><Badge tone={event.result === "Verified" ? "success" : "danger"}>{event.result === "Verified" ? event.eventType : "Unmatched"}</Badge><span className="demo-label">DEMO</span>
      </article>)}
    </div>
  </section>;
}

export function EmployeeEnrollment() {
  const [toast, setToast] = useState("");
  const [status, setStatus] = useState("All statuses");
  const records = employeeEnrollments.filter((employee) => status === "All statuses" || employee.status === status);

  function command(label: string, employee: string) {
    setToast(`${label} queued for ${employee}. Device capability confirmed and audit entry created.`);
    window.setTimeout(() => setToast(""), 3600);
  }

  return <>
    <section className="enrollment-summary">
      <div><span>Employees synced</span><strong>98</strong><small>Across assigned devices</small></div><div><span>Pending sync</span><strong>2</strong><small>1 device offline</small></div><div><span>Sync failed</span><strong>1</strong><small>Capability checked</small></div><div><span>Temporary assignments</span><strong>3</strong><small>Active this week</small></div>
    </section>
    <section className="panel enrollment-panel">
      <div className="attendance-toolbar"><div className="table-search"><span>⌕</span><input aria-label="Search employee enrollment" placeholder="Search employee or machine user ID" /></div><select aria-label="Filter enrollment status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Synced</option><option>Pending</option><option>Failed</option></select><button className="button button-primary" type="button" onClick={() => command("Branch assignment", "selected employee")}>+ Assign branch</button></div>
      <div className="enrollment-list">
        {records.map((employee) => <article className="enrollment-card" key={employee.id}>
          <div className="enrollment-person"><span className="avatar">{employee.name.split(" ").map((part) => part[0]).join("")}</span><div><strong>{employee.name}</strong><span>{employee.id} · Machine ID {employee.machineId}</span><small>{employee.branch}</small></div></div>
          <div className="enrollment-methods"><span>Face <Badge tone={employee.face === "Registered" ? "success" : "neutral"}>{employee.face}</Badge></span><span>Fingerprint <Badge tone={employee.fingerprint === "Registered" ? "success" : "neutral"}>{employee.fingerprint}</Badge></span><span>Card <Badge tone={employee.card === "Registered" ? "success" : "neutral"}>{employee.card}</Badge></span></div>
          <div className="enrollment-sync"><strong>{employee.assignedDevices} devices</strong><span>{employee.pending} pending · Last sync {employee.lastSync}</span><Badge tone={employee.status === "Synced" ? "success" : employee.status === "Failed" ? "danger" : "warning"}>{employee.status}</Badge></div>
          <div className="row-actions"><button type="button" onClick={() => command(employee.status === "Failed" ? "Retry sync" : "Employee sync", employee.id)}>{employee.status === "Failed" ? "Retry sync" : "Sync employee"}</button><button type="button" onClick={() => command("Device assignment", employee.id)}>Assign device</button><button type="button" onClick={() => command("Removal", employee.id)}>Remove</button></div>
        </article>)}
      </div>
    </section>
    <section className="panel temporary-assignment"><div><span className="section-kicker">Cross-branch access</span><h2>Rahim Ahmed · SIT-0025</h2><p>Home branch: Dhaka Head Office</p></div><div><strong>Temporary Barishal assignment</strong><span>15 Aug 2026 → 20 Aug 2026</span><small>BSL-FACE-01 · Auto-remove after expiry</small></div><Badge tone="success">Authorized</Badge><button className="button button-secondary" type="button" onClick={() => command("Temporary assignment review", "SIT-0025")}>Manage assignment</button></section>
    {toast && <div className="attendance-toast" role="status"><span>✓</span>{toast}<button type="button" onClick={() => setToast("")}>×</button></div>}
  </>;
}

export function RawEvents() {
  const [view, setView] = useState("All events");
  const [resolved, setResolved] = useState<string[]>([]);
  const events = view === "Unmatched" ? liveAttendanceEvents.filter((event) => event.result === "Unmatched") : liveAttendanceEvents;
  return <>
    <section className="raw-protection-banner"><span>⌾</span><div><strong>Immutable raw evidence</strong><p>Original device events are never edited. Duplicates and mappings are recorded separately for audit and diagnostics.</p></div></section>
    <section className="raw-counter-grid"><button type="button" onClick={() => setView("All events")} className={view === "All events" ? "active" : ""}><span>Raw events today</span><strong>184</strong></button><button type="button"><span>Processed</span><strong>181</strong></button><button type="button" onClick={() => setView("Unmatched")} className={view === "Unmatched" ? "active" : ""}><span>Unmatched</span><strong>2</strong></button><button type="button"><span>Duplicates excluded</span><strong>1</strong></button><button type="button"><span>Pending</span><strong>3</strong></button></section>
    <section className="panel raw-events-panel"><div className="attendance-toolbar"><strong>{view}</strong><div className="table-search"><span>⌕</span><input aria-label="Search raw attendance" placeholder="Event, machine user or employee ID" /></div><select aria-label="Raw event processing status"><option>All processing states</option><option>Processed</option><option>Pending</option><option>Unmatched</option><option>Duplicate</option></select><button className="button button-secondary">Export diagnostics</button></div>
      <div className="table-scroll"><table className="data-table raw-events-table"><thead><tr><th>Event</th><th>Received</th><th>Machine identity</th><th>HRM employee</th><th>Device / branch</th><th>Authentication</th><th>Processing</th><th>Action</th></tr></thead><tbody>{events.map((event) => <tr key={event.id}><td><span className="mono-id">{event.id}</span><span className="table-secondary">DEMO source</span></td><td>11 Aug 2026<br/><strong>{event.time}</strong></td><td><span className="mono-id">{event.machineUserId}</span></td><td>{event.result === "Unmatched" ? <Badge tone="danger">Not found</Badge> : <><strong className="table-primary">{event.employeeId}</strong><span className="table-secondary">{event.employee}</span></>}</td><td><strong className="table-primary">{event.device}</strong><span className="table-secondary">{event.branch}</span></td><td><Badge tone="info">{event.method}</Badge></td><td><Badge tone={event.result === "Verified" ? "success" : resolved.includes(event.id) ? "neutral" : "warning"}>{event.result === "Verified" ? "Processed" : resolved.includes(event.id) ? "Investigation created" : "Unmatched"}</Badge></td><td>{event.result === "Unmatched" && !resolved.includes(event.id) ? <div className="raw-actions"><button type="button" onClick={() => setResolved([...resolved, event.id])}>Map employee</button><button type="button" onClick={() => setResolved([...resolved, event.id])}>Investigate</button><button type="button" onClick={() => setResolved([...resolved, event.id])}>Ignore</button></div> : <span className="muted">—</span>}</td></tr>)}</tbody></table></div>
    </section>
  </>;
}

export function IntegrationErrorCenter() {
  const [items, setItems] = useState(integrationErrors);
  const [filter, setFilter] = useState("Open issues");
  const visible = items.filter((item) => filter === "All issues" || item.status !== "Resolved");
  function update(id: string, status: string) { setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item)); }
  return <>
    <section className="error-summary"><div><span>Open issues</span><strong>{items.filter((item) => item.status !== "Resolved").length}</strong></div><div><span>Critical</span><strong>1</strong></div><div><span>Assigned</span><strong>4</strong></div><div><span>Resolved today</span><strong>{items.filter((item) => item.status === "Resolved").length}</strong></div></section>
    <section className="panel error-center-panel"><div className="attendance-toolbar"><div className="table-search"><span>⌕</span><input aria-label="Search integration errors" placeholder="Search error, device or branch" /></div><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter integration issues"><option>Open issues</option><option>All issues</option></select><select aria-label="Filter error owner"><option>All assignees</option><option>IT Administrator</option><option>HR Admin</option></select></div>
      <div className="error-list">{visible.map((error) => <article className="error-card" key={error.id}><span className={error.severity === "Critical" ? "error-icon critical" : "error-icon"}>!</span><div className="error-main"><div><strong>{error.type}</strong><span className="mono-id">{error.id}</span><Badge tone={error.severity === "Critical" ? "danger" : "warning"}>{error.severity}</Badge></div><p>{error.note}</p><span>{error.device} · {error.branch} · {error.occurred}</span></div><div className="error-owner"><span>Assigned to</span><strong>{error.owner}</strong><Badge tone={error.status === "Resolved" ? "success" : error.status === "Investigating" ? "info" : "neutral"}>{error.status}</Badge></div><div className="row-actions"><button type="button" onClick={() => update(error.id, "Investigating")}>Retry</button><button type="button" onClick={() => update(error.id, "Investigating")}>Add note</button><button type="button" onClick={() => update(error.id, "Resolved")}>Resolve</button></div></article>)}</div>
    </section>
    <section className="integration-architecture"><span>Attendance terminals</span><i>→</i><span>Secure branch network</span><i>→</i><span>Integration service</span><i>→</i><span>Event queue</span><i>→</i><span>Attendance processor</span><i>→</i><span>Central HRM</span></section>
  </>;
}
