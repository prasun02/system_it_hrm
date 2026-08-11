"use client";

import { useState } from "react";
import { Badge } from "@/components/ui";

const controls = [
  ["reset", "Reset Demo Data"], ["morning", "Generate Morning Attendance"], ["face", "Generate Face Scan"],
  ["fingerprint", "Generate Fingerprint Scan"], ["late", "Generate Late Employee"], ["missing", "Generate Missing Checkout"],
  ["overtime", "Generate Overtime"], ["cross_branch", "Generate Cross-Branch Attendance"], ["unknown", "Generate Unknown Machine User"],
  ["offline", "Simulate Device Offline"], ["recover", "Recover Device"], ["process", "Process Pending Events"],
] as const;

const fullScenario = [
  "Employee scans face at Dhaka",
  "Raw attendance event is generated",
  "Employee becomes Present",
  "Management dashboard updates",
  "Another employee scans fingerprint after office grace period",
  "System calculates Late Minutes",
  "Dhaka employee scans at Barishal",
  "System identifies Cross-Branch Attendance",
  "Unknown Machine User ID generates Unmatched Event",
  "Chattogram attendance device becomes Offline",
  "Head Office receives Device Offline alert",
  "Attendance events remain pending",
  "Device reconnects",
  "Pending events synchronize",
  "Duplicate detection runs",
  "Attendance recalculates",
  "Management dashboard updates",
  "Audit records are generated",
];

type AuditItem = { time: string; action: string; result: string; persisted: boolean };

export function DemoControlCenter() {
  const [running, setRunning] = useState("");
  const [audits, setAudits] = useState<AuditItem[]>([]);
  const [scenarioStep, setScenarioStep] = useState(-1);

  async function run(action: string, label: string) {
    setRunning(action);
    if (action === "full") setScenarioStep(0);
    const response = await fetch("/api/demo-action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) });
    const result = await response.json() as { message?: string; error?: string; timestamp?: string; auditPersisted?: boolean };
    if (action === "full" && response.ok) {
      for (let index = 1; index < fullScenario.length; index += 1) window.setTimeout(() => setScenarioStep(index), index * 120);
    }
    setAudits((items) => [{ time: result.timestamp ? new Date(result.timestamp).toLocaleTimeString("en-BD") : "Now", action: label, result: result.message || result.error || "Action failed", persisted: Boolean(result.auditPersisted) }, ...items].slice(0, 8));
    setRunning("");
  }

  return <>
    <section className="demo-control-status"><div><span className="active-dot" /><strong>DEMO_MODE=true</strong><small>Simulation commands enabled</small></div><div><span>Administrator</span><strong>Bandhan</strong><small>SYSTEM_ADMIN · Active</small></div><div><span>Simulation state</span><strong>Ready</strong><small>7 devices · 100 employees</small></div><Badge tone="warning">DEMO ENVIRONMENT</Badge></section>
    <section className="panel demo-control-panel"><div className="panel-heading"><div><p className="section-kicker">Protected simulator</p><h2>Attendance demonstration controls</h2></div><span className="muted small">Every action creates an audit event</span></div><div className="demo-control-grid">{controls.map(([action, label]) => <button type="button" disabled={Boolean(running)} key={action} onClick={() => run(action, label)}><span>{action === "offline" ? "!" : action === "recover" ? "↻" : action === "reset" ? "↺" : "+"}</span><strong>{label}</strong><small>{running === action ? "Running…" : "Run simulation"}</small></button>)}</div><button className="full-scenario-button" type="button" disabled={Boolean(running)} onClick={() => run("full", "Run Full Demo Scenario")}><span>▶</span><div><strong>Run Full Demo Scenario</strong><small>Face, fingerprint, late, cross-branch, unmatched, offline, recovery, deduplication and recalculation</small></div></button></section>
    <section className="demo-control-lower"><article className="panel"><div className="panel-heading"><div><p className="section-kicker">Scenario progress</p><h2>End-to-end attendance story</h2></div><Badge tone={scenarioStep === fullScenario.length - 1 ? "success" : "info"}>{scenarioStep < 0 ? "Ready" : scenarioStep === fullScenario.length - 1 ? "Complete" : "Running"}</Badge></div><ol className="demo-scenario-list">{fullScenario.map((step, index) => <li className={index <= scenarioStep ? "complete" : ""} key={`${index}-${step}`}><span>{index <= scenarioStep ? "✓" : index + 1}</span>{step}</li>)}</ol></article><article className="panel"><div className="panel-heading"><div><p className="section-kicker">Audit output</p><h2>Bandhan’s recent actions</h2></div><a className="text-link" href="/audit-logs">Open audit log</a></div><div className="demo-audit-list">{audits.length ? audits.map((item, index) => <div key={`${item.time}-${index}`}><span>BA</span><p><strong>{item.action}</strong><small>{item.time} · {item.result}</small></p><Badge tone={item.persisted ? "success" : "info"}>{item.persisted ? "DB audit" : "Demo audit"}</Badge></div>) : <p className="empty-demo-state">Run a simulation to see its audit record here.</p>}</div></article></section>
  </>;
}
