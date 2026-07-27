import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, ProgressBar } from "@/components/ui";
import { employees } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Employee profile",
};

export default async function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const employee = employees.find((item) => item.id === id);

  if (!employee) {
    notFound();
  }

  return (
    <main className="page employee-profile-page">
      <div className="breadcrumb">
        <Link href="/employees">Employees</Link><span>›</span><span>{employee.name}</span>
      </div>

      <section className="profile-hero">
        <div className="profile-identity">
          <span className="avatar avatar-hero">{employee.initials}</span>
          <div>
            <div className="profile-title-line">
              <h1>{employee.name}</h1>
              <Badge tone={employee.status === "Active" ? "success" : "warning"}>
                {employee.status}
              </Badge>
            </div>
            <p>{employee.designation} · {employee.department}</p>
            <div className="profile-contact">
              <span>{employee.id}</span>
              <span>{employee.email}</span>
              <span>{employee.phone}</span>
            </div>
          </div>
        </div>
        <div className="page-actions">
          <button className="button button-secondary" type="button">More actions ⌄</button>
          <button className="button button-primary" type="button">Edit profile</button>
        </div>
      </section>

      <nav className="profile-tabs" aria-label="Employee profile sections">
        <a className="active" href="#overview">Overview</a>
        <a href="#employment">Employment</a>
        <a href="#documents">Documents</a>
        <a href="#onboarding">Onboarding</a>
        <a href="#activity">Activity</a>
      </nav>

      <div className="profile-grid" id="overview">
        <div className="profile-main-column">
          <section className="panel profile-card" id="employment">
            <div className="panel-heading">
              <div><p className="section-kicker">Employment</p><h2>Position details</h2></div>
              <button className="text-button" type="button">Edit</button>
            </div>
            <dl className="detail-grid">
              <div><dt>Department</dt><dd>{employee.department}</dd></div>
              <div><dt>Designation</dt><dd>{employee.designation}</dd></div>
              <div><dt>Employment type</dt><dd>{employee.type}</dd></div>
              <div><dt>Branch</dt><dd>{employee.branch}</dd></div>
              <div><dt>Reporting manager</dt><dd>{employee.manager}</dd></div>
              <div><dt>Work shift</dt><dd>General · 9:00 AM–6:00 PM</dd></div>
              <div><dt>Joining date</dt><dd>{employee.joined}</dd></div>
              <div><dt>Job grade</dt><dd>G4 · Professional</dd></div>
            </dl>
          </section>

          <section className="panel profile-card">
            <div className="panel-heading">
              <div><p className="section-kicker">Contact</p><h2>Personal & emergency details</h2></div>
              <span className="sensitive-label">Restricted</span>
            </div>
            <dl className="detail-grid">
              <div><dt>Work email</dt><dd>{employee.email}</dd></div>
              <div><dt>Work phone</dt><dd>{employee.phone}</dd></div>
              <div><dt>Current address</dt><dd>Visible to authorized HR only</dd></div>
              <div><dt>Emergency contact</dt><dd>Protected field · request access</dd></div>
            </dl>
            <div className="privacy-note">
              <span>⌾</span>
              Private fields are masked in this management view and every access is logged.
            </div>
          </section>

          <section className="panel profile-card" id="documents">
            <div className="panel-heading">
              <div><p className="section-kicker">Secure files</p><h2>Employee documents</h2></div>
              <button className="button button-small button-secondary" type="button">+ Upload document</button>
            </div>
            <div className="document-list">
              <div className="document-row">
                <span className="document-icon">PDF</span>
                <div><strong>Employment contract</strong><span>Verified 12 Jan 2025 · 1.2 MB</span></div>
                <Badge tone="success">Verified</Badge>
                <button type="button" aria-label="More actions for employment contract">•••</button>
              </div>
              <div className="document-row">
                <span className="document-icon">PDF</span>
                <div><strong>National identity document</strong><span>Expires 18 Aug 2026 · 840 KB</span></div>
                <Badge tone="warning">Expiring soon</Badge>
                <button type="button" aria-label="More actions for identity document">•••</button>
              </div>
              <div className="document-row">
                <span className="document-icon">DOC</span>
                <div><strong>Appointment letter</strong><span>Verified 05 Jan 2025 · 420 KB</span></div>
                <Badge tone="success">Verified</Badge>
                <button type="button" aria-label="More actions for appointment letter">•••</button>
              </div>
            </div>
          </section>
        </div>

        <aside className="profile-side-column">
          <section className="panel side-card">
            <div className="panel-heading">
              <div><p className="section-kicker">Profile quality</p><h2>{employee.profileCompletion}% complete</h2></div>
            </div>
            <ProgressBar value={employee.profileCompletion} tone={employee.profileCompletion < 90 ? "warning" : "success"} />
            <ul className="check-list">
              <li className="complete">Identity information</li>
              <li className="complete">Employment information</li>
              <li className="complete">Emergency contact</li>
              <li className={employee.profileCompletion < 90 ? "" : "complete"}>Bank information</li>
              <li className={employee.profileCompletion < 90 ? "" : "complete"}>Required documents</li>
            </ul>
          </section>

          <section className="panel side-card" id="onboarding">
            <div className="panel-heading">
              <div><p className="section-kicker">Lifecycle</p><h2>Onboarding</h2></div>
              <Badge tone="success">Complete</Badge>
            </div>
            <div className="onboarding-score">
              <strong>14/14</strong><span>tasks completed</span>
            </div>
            <p className="muted small">Completed on 10 January 2025 by HR Operations.</p>
            <button className="button button-wide button-secondary" type="button">View checklist</button>
          </section>

          <section className="panel side-card">
            <p className="section-kicker">Secure payment details</p>
            <h2>Bank information</h2>
            <div className="masked-field">
              <span>Account number</span><strong>•••• •••• 4821</strong>
            </div>
            <p className="muted small">Only payroll officers with `bank.read` permission can reveal this information.</p>
          </section>

          <section className="panel side-card" id="activity">
            <p className="section-kicker">Audit trail</p>
            <h2>Recent activity</h2>
            <div className="timeline">
              <div><span /><p><strong>Profile reviewed</strong><small>Today, 4:20 PM · Ayesha Khan</small></p></div>
              <div><span /><p><strong>Document verified</strong><small>25 Jul, 11:14 AM · Samira Noor</small></p></div>
              <div><span /><p><strong>Role assignment updated</strong><small>18 Jul, 2:03 PM · System</small></p></div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
