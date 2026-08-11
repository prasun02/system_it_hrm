"use client";

import { useState } from "react";
import { Badge } from "@/components/ui";
import { branchAttendance, systemHealthCounters } from "@/lib/attendance-demo-data";

const scenarioSteps = [
  { time: "8:55 AM", title: "Rahim scans face at Dhaka", detail: "Event verified · Present count 81 → 82", tone: "success" as const },
  { time: "9:12 AM", title: "Karim scans fingerprint at Barishal", detail: "Office 9:00 · Grace 5m · Late 7m", tone: "warning" as const },
  { time: "9:20 AM", title: "CTG-FACE-01 stops communicating", detail: "Device offline · Attendance data pending", tone: "danger" as const },
  { time: "10:06 AM", title: "Chattogram connection recovers", detail: "7 queued events deduplicated, processed and recalculated", tone: "info" as const },
];

export function AttendanceOverview() {
  const [branch, setBranch] = useState("All branches");
  const [step, setStep] = useState(0);
  const branches = branch === "All branches" ? branchAttendance : branchAttendance.filter((item) => item.branch === branch);

  return (
    <>
      <section className="attendance-health-grid" aria-label="Attendance system health">
        {systemHealthCounters.map((counter) => (
          <a className={`health-counter health-${counter.tone}`} href={counter.key === "offline" ? "/attendance/devices?status=offline" : counter.key === "unmatched" ? "/attendance/raw-events?view=unmatched" : "/attendance/devices"} key={counter.key}>
            <span>{counter.label}</span><strong>{counter.value}</strong><small>{counter.detail}</small>
          </a>
        ))}
      </section>

      <section className="attendance-dashboard-grid">
        <article className="panel branch-attendance-panel">
          <div className="panel-heading attendance-panel-heading">
            <div><p className="section-kicker">Branch-wise attendance</p><h2>Today across the company</h2></div>
            <select aria-label="Select branch" value={branch} onChange={(event) => setBranch(event.target.value)}>
              <option>All branches</option>
              {branchAttendance.map((item) => <option key={item.branch}>{item.branch}</option>)}
            </select>
          </div>
          <div className="branch-attendance-list">
            {branches.map((item) => {
              const percentage = Math.round((item.present / item.total) * 100);
              return (
                <button className="branch-attendance-row" key={item.branch} type="button" onClick={() => setBranch(item.branch)}>
                  <div className="branch-attendance-name"><strong>{item.branch}</strong><span>{item.total} employees</span></div>
                  <div><span>Present</span><strong>{item.present}</strong></div>
                  <div><span>Late</span><strong>{item.late}</strong></div>
                  <div><span>Leave</span><strong>{item.leave}</strong></div>
                  <div><span>In office</span><strong>{item.inOffice}</strong></div>
                  <div className="branch-rate"><strong>{percentage}%</strong><span className="micro-progress"><i style={{ width: `${percentage}%` }} /></span></div>
                  <Badge tone={item.devicesOffline ? "danger" : item.completeness === "Complete" ? "success" : "warning"}>{item.devicesOffline ? "Data pending" : item.completeness}</Badge>
                </button>
              );
            })}
          </div>
        </article>

        <article className="panel in-office-panel">
          <div className="panel-heading"><div><p className="section-kicker">Currently in office</p><h2>77 employees</h2></div><span className="live-pill"><i /> Live</span></div>
          <div className="in-office-total"><strong>77</strong><span>reliably checked in</span></div>
          <div className="in-office-list">
            {branchAttendance.map((item) => <button type="button" key={item.branch} onClick={() => setBranch(item.branch)}><span>{item.branch.replace(" Branch", "")}</span><strong>{item.inOffice}</strong></button>)}
          </div>
          <div className="data-quality-note"><strong>Data quality notice</strong><span>Chattogram may be incomplete because CTG-FACE-01 is offline. Absence is not inferred during an outage.</span></div>
        </article>
      </section>

      <section className="panel demo-scenario-panel">
        <div className="panel-heading attendance-panel-heading">
          <div><p className="section-kicker">Interactive demo · 11 August 2026</p><h2>Biometric attendance recovery scenario</h2></div>
          <button className="button button-secondary" type="button" onClick={() => setStep((value) => (value + 1) % scenarioSteps.length)}>{step === scenarioSteps.length - 1 ? "Restart scenario" : "Advance scenario"}</button>
        </div>
        <div className="scenario-timeline">
          {scenarioSteps.map((item, index) => (
            <div className={index <= step ? "scenario-step reached" : "scenario-step"} key={item.time}>
              <span className="scenario-marker">{index < step ? "✓" : index + 1}</span>
              <time>{item.time}</time><strong>{item.title}</strong><p>{item.detail}</p>
              {index === step && <Badge tone={item.tone}>Current state</Badge>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

