import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { DEMO_SESSION_COOKIE, verifyDemoSessionToken } from "@/lib/demo-session";

const actions = {
  reset: "Demo data returned to the reproducible System IT seed state.",
  morning: "Morning attendance generated: 82 present, 7 late, 6 on leave and 5 absent.",
  face: "Face scan generated at DHA-FACE-01 and processed for SIT-0025.",
  fingerprint: "Fingerprint scan generated at BSL-FINGER-01 and processed for SIT-0047.",
  late: "Late event generated: 7 minutes after the configured grace period.",
  missing: "Missing checkout exception generated for SIT-0062.",
  overtime: "Potential overtime of 48 minutes generated for approval.",
  cross_branch: "Cross-branch attendance generated: Dhaka employee at Barishal.",
  unknown: "Unknown machine user 9072 sent to Unmatched Attendance.",
  offline: "CTG-FACE-01 is offline. Attendance data is pending; nobody was marked absent.",
  recover: "CTG-FACE-01 recovered and seven queued events were received.",
  process: "Pending events deduplicated, processed and attendance recalculated.",
  full: "Full 18-step biometric attendance scenario completed successfully.",
} as const;

async function writeAudit(action: keyof typeof actions) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: company } = await supabase.from("companies").select("id").eq("slug", "system-it-demo").maybeSingle();
  if (!company) return false;
  await supabase.from("audit_logs").insert({ company_id: company.id, action: `demo.${action}`, module: "Demo Control", record_id: `DEMO-${Date.now()}`, new_value: { actor: "Bandhan", role: "SYSTEM_ADMIN", result: actions[action] } });
  return true;
}

export async function POST(request: NextRequest) {
  if (process.env.DEMO_MODE === "false") return NextResponse.json({ error: "Demo mode is disabled." }, { status: 404 });
  const session = await verifyDemoSessionToken(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
  if (!session) return NextResponse.json({ error: "SYSTEM_ADMIN demo session required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { action?: string } | null;
  if (!body?.action || !(body.action in actions)) return NextResponse.json({ error: "Unsupported demo action." }, { status: 400 });
  const action = body.action as keyof typeof actions;
  const persisted = await writeAudit(action);
  return NextResponse.json({ action, message: actions[action], actor: session.name, role: session.role, auditPersisted: persisted, timestamp: new Date().toISOString() });
}

