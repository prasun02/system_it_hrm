import type { Metadata } from "next";
import { Badge, PageHeader } from "@/components/ui";
import { auditEvents } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Audit logs",
};

export default function AuditLogsPage() {
  return (
    <main className="page">
      <PageHeader
        eyebrow="Governance"
        title="Audit logs"
        description="An immutable history of sensitive access, record changes and security events."
        actions={<button className="button button-secondary" type="button">Export audit report</button>}
      />

      <section className="security-banner">
        <span aria-hidden="true">⌾</span>
        <div>
          <strong>Protected system record</strong>
          <p>Audit events cannot be edited or deleted by normal users. Sensitive access is retained for review.</p>
        </div>
      </section>

      <section className="panel audit-panel">
        <div className="audit-toolbar">
          <div className="table-search">
            <span aria-hidden="true">⌕</span>
            <input aria-label="Search audit logs" placeholder="Search actor, action or record ID" />
          </div>
          <select aria-label="Filter audit module" defaultValue="all">
            <option value="all">All modules</option>
            <option>Employees</option>
            <option>Documents</option>
            <option>Access control</option>
          </select>
          <button className="button button-secondary" type="button">27 Jul 2026</button>
        </div>
        <div className="table-scroll">
          <table className="data-table audit-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Module</th>
                <th>Record</th>
                <th>Classification</th>
                <th>Date &amp; time</th>
              </tr>
            </thead>
            <tbody>
              {auditEvents.map((event) => (
                <tr key={event.id}>
                  <td><span className="mono-id">{event.id}</span></td>
                  <td><strong className="table-primary">{event.actor}</strong></td>
                  <td>{event.action}</td>
                  <td>{event.module}</td>
                  <td><span className="mono-id">{event.record}</span></td>
                  <td>
                    <Badge
                      tone={
                        event.risk === "High"
                          ? "danger"
                          : event.risk === "Sensitive"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {event.risk}
                    </Badge>
                  </td>
                  <td>{event.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="table-footer">
          <span>Showing the latest 6 of 1,192 events</span>
          <button className="button button-small button-secondary" type="button">Load more</button>
        </footer>
      </section>
    </main>
  );
}
