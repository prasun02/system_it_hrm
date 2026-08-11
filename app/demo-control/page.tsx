import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DemoControlCenter } from "@/components/demo-control-center";
import { PageHeader } from "@/components/ui";
import { fallbackCompanySettings } from "@/lib/company-settings";
import { DEMO_SESSION_COOKIE, verifyDemoSessionToken } from "@/lib/demo-session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demo Control Center" };

export default async function DemoControlPage() {
  const config = fallbackCompanySettings();
  if (!config.demoMode) return <main className="page"><PageHeader eyebrow="System administration" title="Demo Control Center" description="The simulator is disabled because DEMO_MODE=false." /><section className="panel demo-disabled-panel"><strong>Production mode is active</strong><p>Demo reset, simulated devices, synthetic events and demo credentials are unavailable.</p></section></main>;
  const cookieStore = await cookies();
  const session = await verifyDemoSessionToken(cookieStore.get(DEMO_SESSION_COOKIE)?.value);
  if (!session) redirect("/login");
  return <main className="page"><PageHeader eyebrow="System administration · Bandhan" title="Demo Control Center" description="Run safe, repeatable HR and biometric attendance scenarios for System IT management." actions={<a className="button button-secondary" href="/api/demo-logout">End demo session</a>} /><DemoControlCenter /></main>;
}
