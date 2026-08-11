export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function StatCard({
  label,
  value,
  detail,
  trend,
  tone,
  href,
}: {
  label: string;
  value: string;
  detail: string;
  trend: string;
  tone: "navy" | "green" | "blue" | "orange";
  href?: string;
}) {
  const content = (
    <article className={`stat-card stat-${tone} ${href ? "stat-card-link" : ""}`}>
      <div className="stat-top">
        <span className="stat-icon" aria-hidden="true">
          {tone === "green" ? "✓" : tone === "blue" ? "◇" : tone === "orange" ? "!" : "◎"}
        </span>
        <span className="stat-trend">{trend}</span>
      </div>
      <p>{label}</p>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </article>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export function ProgressBar({
  value,
  tone = "primary",
}: {
  value: number;
  tone?: "primary" | "success" | "warning" | "info";
}) {
  return (
    <div
      className={`progress-track progress-${tone}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
import Link from "next/link";
