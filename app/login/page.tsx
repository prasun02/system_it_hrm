import type { Metadata } from "next";
import { fallbackCompanySettings } from "@/lib/company-settings";

export const metadata: Metadata = { title: "Demo administrator login" };

export default function LoginPage() {
  const config = fallbackCompanySettings();
  if (!config.demoMode) return <main className="demo-login-page"><section className="demo-login-card"><div className="demo-login-brand"><span>SI</span><div><strong>System IT HRM</strong><small>Production mode</small></div></div><div className="demo-disabled-notice"><strong>Demo login disabled</strong><span>DEMO_MODE=false. Configure production authentication before granting access.</span></div></section></main>;
  return <main className="demo-login-page"><section className="demo-login-card"><div className="demo-login-brand"><span>SI</span><div><strong>System IT HRM</strong><small>Management demonstration</small></div></div><div className="demo-login-copy"><span className="demo-label">DEMO ENVIRONMENT</span><h1>Welcome, Bandhan</h1><p>Open the System IT demonstration as the seeded System Administrator. No production password is stored or displayed.</p></div><dl className="demo-admin-profile"><div><dt>Name</dt><dd>Bandhan</dd></div><div><dt>Company</dt><dd>System IT</dd></div><div><dt>Role</dt><dd>System Administrator</dd></div><div><dt>Role code</dt><dd><code>SYSTEM_ADMIN</code></dd></div><div><dt>Email</dt><dd>bandhan@systemit.demo</dd></div><div><dt>Status</dt><dd><span className="active-dot" /> Active</dd></div></dl><form action="/api/demo-login" method="post"><button className="button button-primary button-wide" type="submit">Enter System IT demo</button></form><p className="demo-login-footnote">All people and records are synthetic. No physical biometric device is connected.</p></section></main>;
}
