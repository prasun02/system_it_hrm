import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, PageHeader } from "@/components/ui";
import { moduleDemoData } from "@/lib/module-demo-data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: moduleDemoData[slug]?.title || "HR module" };
}

export default async function ModuleDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demoModule = moduleDemoData[slug];
  if (!demoModule) notFound();
  return <main className="page module-demo-page"><PageHeader eyebrow="System IT HRM · Demo module" title={demoModule.title} description={demoModule.description} actions={slug === "payroll" ? <Link className="button button-primary" href="/documents/payslip">Open demo payslip</Link> : <button className="button button-primary" type="button">+ New demo record</button>} />
    <section className="module-metrics">{demoModule.metrics.map((metric) => <a href="#records" key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.detail}</small></a>)}</section>
    {slug === "payroll" || slug === "hr-requests" || slug === "reports" ? <nav className="document-demo-links" aria-label="Demo HR documents"><span>System IT documents</span><Link href="/documents/payslip">Payslip</Link><Link href="/documents/appointment-letter">Appointment letter</Link><Link href="/documents/salary-certificate">Salary certificate</Link><Link href="/documents/experience-certificate">Experience certificate</Link><Link href="/documents/notice">Notice</Link></nav> : null}
    <section className="panel module-records" id="records"><div className="panel-heading"><div><p className="section-kicker">Synthetic records</p><h2>Recent activity</h2></div><Badge tone="info">DEMO DATA</Badge></div><div className="table-scroll"><table className="data-table"><thead><tr><th>Reference</th><th>Record</th><th>Employee / owner</th><th>Status</th><th>Amount</th><th>Date</th></tr></thead><tbody>{demoModule.records.map((record) => <tr key={record.id}><td><span className="mono-id">{record.id}</span></td><td><strong className="table-primary">{record.subject}</strong></td><td>{record.owner}</td><td><Badge tone={record.status === "Approved" ? "success" : record.status === "Pending" ? "warning" : "info"}>{record.status}</Badge></td><td>{record.amount || "—"}</td><td>{record.date}</td></tr>)}</tbody></table></div><footer className="table-footer"><span>All records are fictional and safe for demonstration.</span><button className="button button-small button-secondary" type="button">Export demo report</button></footer></section>
  </main>;
}
