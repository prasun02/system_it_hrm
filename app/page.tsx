import Link from "next/link";
import {
  Badge,
  PageHeader,
  ProgressBar,
  StatCard,
} from "@/components/ui";
import {
  attendanceActivity,
  departmentHealth,
  pendingApprovals,
} from "@/lib/demo-data";

export default function Home() {
  return (
    <main className="page">
      <PageHeader
        eyebrow="Monday, 27 July 2026"
        title="Good afternoon, Ayesha"
        description="Here’s what needs your attention across the organization today."
        actions={
          <>
            <button className="button button-secondary" type="button">
              July 2026
            </button>
            <Link className="button button-primary" href="/employees">
              + Add employee
            </Link>
          </>
        }
      />

      <section className="insight-banner" aria-label="System generated insight">
        <span className="insight-icon" aria-hidden="true">↗</span>
        <div>
          <p className="insight-label">System-generated indicator</p>
          <p>
            Operations absence is <strong>2.1× the company average</strong> this
            month. Review the six repeated absence cases before the next roster.
          </p>
        </div>
        <button className="text-button" type="button">Review insight →</button>
      </section>

      <section className="stats-grid" aria-label="Today at a glance">
        <StatCard
          label="Total employees"
          value="100"
          detail="92 active · 8 on probation"
          trend="+4 this quarter"
          tone="navy"
        />
        <StatCard
          label="Present today"
          value="84"
          detail="84% attendance rate"
          trend="+3.2% vs last Monday"
          tone="green"
        />
        <StatCard
          label="On leave"
          value="7"
          detail="3 departments affected"
          trend="2 return tomorrow"
          tone="blue"
        />
        <StatCard
          label="Late arrivals"
          value="9"
          detail="Average delay 18 min"
          trend="3 repeated cases"
          tone="orange"
        />
      </section>

      <section className="dashboard-grid">
        <article className="panel attendance-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Today’s attendance</p>
              <h2>Workforce availability</h2>
            </div>
            <Link className="text-link" href="/employees">View details</Link>
          </div>
          <div className="attendance-overview">
            <div className="attendance-ring" aria-label="84 percent attendance">
              <div>
                <strong>84%</strong>
                <span>present</span>
              </div>
            </div>
            <div className="legend-list">
              <div><span className="legend-dot green" />Present <strong>84</strong></div>
              <div><span className="legend-dot amber" />Late <strong>9</strong></div>
              <div><span className="legend-dot blue" />On leave <strong>7</strong></div>
              <div><span className="legend-dot gray" />Absent <strong>0</strong></div>
            </div>
          </div>
          <div className="live-strip">
            <span className="live-dot" />
            <span><strong>68</strong> employees currently checked in</span>
            <span className="muted">Last sync 2 minutes ago</span>
          </div>
        </article>

        <article className="panel approvals-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Approvals</p>
              <h2>Waiting on you</h2>
            </div>
            <Badge tone="warning">12 pending</Badge>
          </div>
          <div className="approval-list">
            {pendingApprovals.map((item) => (
              <div className="approval-item" key={item.id}>
                <span className={`approval-symbol ${item.tone}`} aria-hidden="true">
                  {item.symbol}
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.meta}</span>
                </div>
                <span className="approval-count">{item.count}</span>
              </div>
            ))}
          </div>
          <button className="button button-wide button-secondary" type="button">
            Open approval center
          </button>
        </article>

        <article className="panel department-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Department pulse</p>
              <h2>Attendance health</h2>
            </div>
            <span className="muted small">July average</span>
          </div>
          <div className="department-list">
            {departmentHealth.map((department) => (
              <div className="department-row" key={department.name}>
                <div className="department-meta">
                  <span>{department.name}</span>
                  <strong>{department.value}%</strong>
                </div>
                <ProgressBar
                  value={department.value}
                  tone={department.value < 85 ? "warning" : "success"}
                />
              </div>
            ))}
          </div>
          <div className="decision-note">
            <span aria-hidden="true">i</span>
            Operations is below the 85% attendance watch threshold.
          </div>
        </article>

        <article className="panel payroll-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Payroll preview</p>
              <h2>July workforce cost</h2>
            </div>
            <Badge tone="info">Under review</Badge>
          </div>
          <p className="payroll-total">৳6.84M</p>
          <p className="muted">Estimated net payroll for 100 employees</p>
          <div className="payroll-bars" aria-label="Payroll cost breakdown">
            <div>
              <span>Base salary</span><strong>৳5.12M</strong>
              <ProgressBar value={75} tone="primary" />
            </div>
            <div>
              <span>Allowances</span><strong>৳1.26M</strong>
              <ProgressBar value={19} tone="info" />
            </div>
            <div>
              <span>Overtime</span><strong>৳0.46M</strong>
              <ProgressBar value={7} tone="warning" />
            </div>
          </div>
          <p className="cost-change"><strong>↓ 3.4%</strong> projected vs June</p>
        </article>
      </section>

      <section className="dashboard-lower-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Live attendance</p>
              <h2>Recent activity</h2>
            </div>
            <button className="text-button" type="button">See live list →</button>
          </div>
          <div className="activity-table" role="table" aria-label="Recent attendance">
            {attendanceActivity.map((item) => (
              <div className="activity-row" role="row" key={item.name}>
                <span className="avatar avatar-small">{item.initials}</span>
                <div className="activity-person">
                  <strong>{item.name}</strong>
                  <span>{item.department}</span>
                </div>
                <Badge tone={item.status === "Late" ? "warning" : "success"}>
                  {item.status}
                </Badge>
                <time>{item.time}</time>
              </div>
            ))}
          </div>
        </article>

        <article className="panel alerts-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">HR alerts</p>
              <h2>Coming up</h2>
            </div>
            <span className="muted small">Next 30 days</span>
          </div>
          <div className="alert-list">
            <div className="alert-row">
              <span className="date-chip"><strong>31</strong>Jul</span>
              <div><strong>3 probation reviews due</strong><span>Managers have 4 days to respond</span></div>
            </div>
            <div className="alert-row">
              <span className="date-chip blue"><strong>05</strong>Aug</span>
              <div><strong>2 contracts expiring</strong><span>Both in Technical Support</span></div>
            </div>
            <div className="alert-row">
              <span className="date-chip amber"><strong>12</strong>Aug</span>
              <div><strong>6 documents expire</strong><span>National ID and safety certificates</span></div>
            </div>
          </div>
          <Link className="button button-wide button-secondary" href="/employees">
            Review employee alerts
          </Link>
        </article>
      </section>
    </main>
  );
}
