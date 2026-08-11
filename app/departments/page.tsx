import type { Metadata } from "next";
import { Badge, PageHeader, ProgressBar } from "@/components/ui";
import { departmentsSummary } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Departments",
};

export default function DepartmentsPage() {
  return (
    <main className="page">
      <PageHeader
        eyebrow="Organization"
        title="Departments"
        description="Monitor team structure, reporting ownership and workforce health."
        actions={<button className="button button-primary" type="button">+ Add department</button>}
      />

      <section className="org-summary">
        <div><span>Departments</span><strong>10</strong><small>Across 5 branches</small></div>
        <div><span>Average team size</span><strong>10</strong><small>Employees per department</small></div>
        <div><span>Open positions</span><strong>7</strong><small>3 marked urgent</small></div>
        <div><span>Reporting gaps</span><strong>2</strong><small>Employees need managers</small></div>
      </section>

      <section className="department-cards">
        {departmentsSummary.map((department) => (
          <article className="panel department-card" key={department.name}>
            <div className="department-card-top">
              <span className={`department-mark ${department.color}`}>
                {department.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
              </span>
              <button type="button" aria-label={`More actions for ${department.name}`}>•••</button>
            </div>
            <h2>{department.name}</h2>
            <p>Department head · <strong>{department.lead}</strong></p>
            <div className="department-numbers">
              <div><strong>{department.headcount}</strong><span>Employees</span></div>
              <div><strong>{department.openRoles}</strong><span>Open roles</span></div>
            </div>
            <div className="department-attendance">
              <div><span>Attendance health</span><strong>{department.attendance}%</strong></div>
              <ProgressBar value={department.attendance} tone={department.attendance < 85 ? "warning" : "success"} />
            </div>
            {department.attendance < 85 ? (
              <Badge tone="warning">Below attendance threshold</Badge>
            ) : (
              <Badge tone="success">Healthy</Badge>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
