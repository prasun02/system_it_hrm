import type { Metadata } from "next";
import Link from "next/link";
import { EmployeeDirectory } from "@/components/employee-directory";
import { Badge, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Employees",
};

export default function EmployeesPage() {
  return (
    <main className="page">
      <PageHeader
        eyebrow="People directory"
        title="Employees"
        description="Manage employee records, employment details, documents and lifecycle status."
        actions={
          <>
            <button className="button button-secondary" type="button">Import</button>
            <Link className="button button-primary" href="/employees/SIT-0001">
              + Add employee
            </Link>
          </>
        }
      />

      <section className="mini-stats">
        <div><span className="mini-icon navy">◎</span><p>Total employees<strong>100</strong></p><Badge tone="info">+4 this quarter</Badge></div>
        <div><span className="mini-icon green">✓</span><p>Active workforce<strong>92</strong></p><span className="muted small">92% of headcount</span></div>
        <div><span className="mini-icon amber">◷</span><p>On probation<strong>8</strong></p><Badge tone="warning">3 reviews due</Badge></div>
        <div><span className="mini-icon red">!</span><p>Needs attention<strong>6</strong></p><Badge tone="danger">Incomplete profiles</Badge></div>
      </section>

      <div className="section-title-row">
        <div>
          <h2>Employee directory</h2>
          <p>Demo records are entirely synthetic and contain no real personal information.</p>
        </div>
        <div className="view-toggle" aria-label="Directory view">
          <button className="active" type="button" aria-label="Table view">▤</button>
          <button type="button" aria-label="Grid view">▦</button>
        </div>
      </div>

      <EmployeeDirectory />
    </main>
  );
}
