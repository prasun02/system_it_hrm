"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui";
import { attendanceDevices, type AttendanceDevice, type DeviceStatus } from "@/lib/attendance-demo-data";

function statusTone(status: DeviceStatus) {
  if (status === "Online") return "success" as const;
  if (status === "Offline" || status === "Authentication Failed") return "danger" as const;
  return "warning" as const;
}

export function DeviceManagement() {
  const [status, setStatus] = useState("All statuses");
  const [branch, setBranch] = useState("All branches");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AttendanceDevice | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => attendanceDevices.filter((device) =>
    (status === "All statuses" || device.status === status) &&
    (branch === "All branches" || device.branch === branch) &&
    `${device.id} ${device.name} ${device.model}`.toLowerCase().includes(query.toLowerCase())), [status, branch, query]);

  const counters = [
    { label: "Total devices", value: attendanceDevices.length, filter: "All statuses" },
    { label: "Online", value: attendanceDevices.filter((device) => device.status === "Online").length, filter: "Online" },
    { label: "Offline", value: attendanceDevices.filter((device) => device.status === "Offline").length, filter: "Offline" },
    { label: "Sync problem", value: attendanceDevices.filter((device) => device.syncStatus !== "Synced").length, filter: "All statuses" },
    { label: "Time mismatch", value: attendanceDevices.filter((device) => Math.abs(device.timeDifferenceSeconds) > 300).length, filter: "Time Mismatch" },
  ];

  return (
    <>
      <section className="device-counter-grid">
        {counters.map((counter) => <button className={status === counter.filter ? "active" : ""} type="button" key={counter.label} onClick={() => setStatus(counter.filter)}><span>{counter.label}</span><strong>{counter.value}</strong><small>Click to filter</small></button>)}
      </section>

      <section className="offline-alert" role="status"><span>!</span><div><strong>CTG-FACE-01 is offline</strong><p>Chattogram Branch · Last communication 10 Aug 2026, 4:42 PM · Attendance data pending</p></div><Badge tone="danger">Notified IT & branch manager</Badge></section>

      <section className="panel device-registry-panel">
        <div className="attendance-toolbar">
          <div className="table-search"><span aria-hidden="true">⌕</span><input aria-label="Search devices" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search device ID, name or model" /></div>
          <select aria-label="Filter branch" value={branch} onChange={(event) => setBranch(event.target.value)}><option>All branches</option>{[...new Set(attendanceDevices.map((device) => device.branch))].map((name) => <option key={name}>{name}</option>)}</select>
          <select aria-label="Filter status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Online</option><option>Offline</option><option>Time Mismatch</option></select>
          <button className="button button-primary" type="button" onClick={() => setAdding(true)}>+ Add device</button>
        </div>
        <div className="table-scroll">
          <table className="data-table device-table">
            <thead><tr><th>Device</th><th>Branch & location</th><th>Connection</th><th>Status</th><th>Last seen</th><th>Employees</th><th>Today</th><th>Sync</th></tr></thead>
            <tbody>{filtered.map((device) => (
              <tr key={device.id} onClick={() => setSelected(device)}>
                <td><strong className="table-primary">{device.id}</strong><span className="table-secondary">{device.name}</span><Badge tone="info">DEMO / SIMULATED DEVICE</Badge></td>
                <td><strong className="table-primary">{device.branch}</strong><span className="table-secondary">{device.location}</span></td>
                <td><span className="mono-id">{device.ip}:{device.port}</span><span className="table-secondary">{device.connection}</span></td>
                <td><Badge tone={statusTone(device.status)}>{device.status}</Badge></td>
                <td>{device.lastSeen}</td><td>{device.employeeCount}<span className="table-secondary">{device.pendingEmployees} pending</span></td><td>{device.eventCount}</td>
                <td><Badge tone={device.syncStatus === "Synced" ? "success" : "warning"}>{device.syncStatus}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <footer className="table-footer"><span>Showing {filtered.length} simulated devices · Credentials are never displayed</span></footer>
      </section>

      {selected && <DeviceDetails device={selected} onClose={() => setSelected(null)} />}
      {adding && <AddDeviceDialog onClose={() => setAdding(false)} onSaved={() => { setAdding(false); setNotice("Demo device registration validated. Connect Supabase to persist it and add its protected credential reference."); }} />}
      {notice && <div className="attendance-toast" role="status"><span>✓</span>{notice}<button type="button" onClick={() => setNotice("")}>×</button></div>}
    </>
  );
}

function AddDeviceDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  return <div className="device-detail-overlay" role="presentation" onMouseDown={onClose}><form className="device-detail-drawer add-device-form" role="dialog" aria-modal="true" aria-label="Register attendance device" onSubmit={(event) => { event.preventDefault(); onSaved(); }} onMouseDown={(event) => event.stopPropagation()}>
    <div className="drawer-header"><div><span className="demo-label">SECURE REGISTRATION</span><h2>Add attendance device</h2><p>Register the device metadata first. Secrets remain in the protected credential service.</p></div><button type="button" aria-label="Close device form" onClick={onClose}>×</button></div>
    <div className="device-form-grid">
      <label>Device ID<input name="deviceId" required placeholder="e.g. RJH-FACE-01" /></label>
      <label>Device name<input name="deviceName" required placeholder="Rajshahi entrance terminal" /></label>
      <label>Branch<select name="branch" required><option value="">Select branch</option><option>Dhaka Head Office</option><option>Barishal Branch</option><option>Chattogram Branch</option><option>Khulna Branch</option></select></label>
      <label>Office location<input name="location" required placeholder="Main entrance" /></label>
      <label>Brand<input name="brand" required placeholder="Hikvision or compatible brand" /></label>
      <label>Model<input name="model" required placeholder="Device model" /></label>
      <label>IP / connection reference<input name="ip" required placeholder="Private IP or gateway reference" /></label>
      <label>Port<input name="port" required inputMode="numeric" placeholder="443" /></label>
      <label>Integration type<select name="integration" required><option>Hikvision ISAPI</option><option>HikCentral</option><option>Middleware connector</option><option>Scheduled import</option><option>Generic provider</option></select></label>
      <label>Credential reference<input name="credentialReference" required placeholder="Secret manager reference — never a password" /></label>
    </div>
    <div className="credential-notice"><strong>Passwords are not accepted here</strong><span>Only an opaque secret-manager reference is stored. Normal HR users cannot access credential records.</span></div>
    <div className="drawer-actions"><button className="button button-secondary" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">Validate & register</button></div>
  </form></div>;
}

function DeviceDetails({ device, onClose }: { device: AttendanceDevice; onClose: () => void }) {
  return <div className="device-detail-overlay" role="presentation" onMouseDown={onClose}><aside className="device-detail-drawer" role="dialog" aria-modal="true" aria-label={`${device.id} details`} onMouseDown={(event) => event.stopPropagation()}>
    <div className="drawer-header"><div><span className="demo-label">DEMO / SIMULATED DEVICE</span><h2>{device.id}</h2><p>{device.name}</p></div><button type="button" aria-label="Close device details" onClick={onClose}>×</button></div>
    <div className="drawer-status"><Badge tone={statusTone(device.status)}>{device.status}</Badge><span>Last seen {device.lastSeen}</span></div>
    <dl className="device-detail-grid">
      <div><dt>Branch</dt><dd>{device.branch}</dd></div><div><dt>Location</dt><dd>{device.location}</dd></div>
      <div><dt>Model</dt><dd>{device.brand} · {device.model}</dd></div><div><dt>Firmware</dt><dd>{device.firmware}</dd></div>
      <div><dt>Connection reference</dt><dd>{device.ip}:{device.port}</dd></div><div><dt>Integration</dt><dd>{device.integration}</dd></div>
      <div><dt>Last attendance</dt><dd>{device.lastAttendance}</dd></div><div><dt>Last employee sync</dt><dd>{device.lastEmployeeSync}</dd></div>
      <div><dt>Registered employees</dt><dd>{device.employeeCount}</dd></div><div><dt>Pending sync</dt><dd>{device.pendingEmployees}</dd></div>
      <div><dt>Time difference</dt><dd className={Math.abs(device.timeDifferenceSeconds) > 300 ? "danger-text" : ""}>{device.timeDifferenceSeconds}s</dd></div><div><dt>Storage</dt><dd>{device.storage}</dd></div>
    </dl>
    <section className="capability-card"><h3>Device capabilities</h3>{Object.entries(device.capabilities).map(([key, value]) => <div key={key}><span>{key.replace(/([A-Z])/g, " $1")}</span><Badge tone={value === true || value === "Supported" ? "success" : value === false || value === "Unsupported" ? "neutral" : "warning"}>{typeof value === "boolean" ? value ? "Supported" : "Unsupported" : value}</Badge></div>)}</section>
    <div className="credential-notice"><strong>Credential protected</strong><span>The browser only receives a credential reference. Device passwords are resolved by the trusted integration service.</span></div>
  </aside></div>;
}
