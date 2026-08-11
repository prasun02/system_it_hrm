import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintDocumentButton } from "@/components/print-document-button";
import { getCompanySettings } from "@/lib/company-settings";

type DocumentDefinition = {
  title: string;
  reference: string;
  subject: string;
  intro: string;
  paragraphs: string[];
};

const documents: Record<string, DocumentDefinition> = {
  payslip: {
    title: "Payslip",
    reference: "PAY-SIT-0012-2026-07",
    subject: "Demo Employee 012 · SIT-0012 · Information Technology",
    intro: "Payroll period: July 2026",
    paragraphs: ["Gross salary: BDT 68,500", "Demo deductions: BDT 5,620", "Net salary: BDT 62,880"],
  },
  "appointment-letter": {
    title: "Appointment Letter",
    reference: "APT-SIT-2026-004",
    subject: "Demo Employee 004 · SIT-0004",
    intro: "Synthetic appointment effective 01 August 2026",
    paragraphs: ["Position: Support Engineer", "Branch: Dhaka Head Office", "This document contains demonstration data only and is not an employment offer."],
  },
  "salary-certificate": {
    title: "Salary Certificate",
    reference: "SAL-SIT-2026-012",
    subject: "Demo Employee 012 · SIT-0012",
    intro: "Synthetic salary certification for demonstration",
    paragraphs: ["Monthly gross salary: BDT 68,500", "Employment status: Active", "This certificate is generated from fictional records."],
  },
  "experience-certificate": {
    title: "Experience Certificate",
    reference: "EXP-SIT-2026-003",
    subject: "Demo Employee 003 · SIT-0003",
    intro: "Synthetic service period: 01 January 2023 to 31 July 2026",
    paragraphs: ["Last designation: Operations Executive", "Last branch: Barishal Branch", "This certificate is provided solely for the System IT HRM demonstration."],
  },
  notice: {
    title: "Employee Notice",
    reference: "NOT-SIT-2026-008",
    subject: "Information security refresher training",
    intro: "Demo publication date: 11 August 2026",
    paragraphs: ["All synthetic employees are scheduled for the information security refresher course.", "Training completion is due by 31 August 2026.", "No real employee or private information is included."],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  return { title: documents[type]?.title || "HR document" };
}

export default async function DemoDocumentPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const document = documents[type];
  if (!document) notFound();
  const company = await getCompanySettings();

  return <main className="page document-preview-page">
    <div className="document-preview-toolbar"><Link className="button button-secondary" href="/modules/payroll">Back to payroll</Link><span>Printable demo document</span><PrintDocumentButton /></div>
    <article className="hr-document">
      <header><div className="document-mark">SI</div><div><strong>{company.appName}</strong><span>{company.companyName}</span></div><p>{company.headOffice}<br />{company.country}<br />{company.address || "Demo address · Configure in Company Settings"}</p></header>
      <div className="document-title"><p>DEMO / SYNTHETIC DOCUMENT</p><h1>{document.title}</h1><span>Reference: {document.reference}</span></div>
      <section><h2>{document.subject}</h2><p>{document.intro}</p>{document.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
      {type === "payslip" ? <table className="document-payroll-table"><thead><tr><th>Description</th><th>Amount</th></tr></thead><tbody><tr><td>Base salary and allowances</td><td>BDT 68,500</td></tr><tr><td>Tax and demo deductions</td><td>BDT 5,620</td></tr><tr><td><strong>Net salary</strong></td><td><strong>BDT 62,880</strong></td></tr></tbody></table> : null}
      <footer><div><span>Prepared by</span><strong>Bandhan</strong><small>System Administrator</small></div><div><span>For</span><strong>{company.companyName}</strong><small>{company.timezone} · {company.currency}</small></div></footer>
    </article>
  </main>;
}
