import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the System IT management dashboard", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>System IT HRM<\/title>/i);
  assert.match(html, /Good afternoon, Bandhan/);
  assert.match(html, /DEMO ENVIRONMENT/);
  assert.match(html, /Employees/);
  assert.match(html, /Workforce availability/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("production mode gates synthetic records and demo actions", async () => {
  const [layout, companySettings, actionRoute, loginRoute] = await Promise.all([
    readFile(new URL("app/layout.tsx", root), "utf8"),
    readFile(new URL("lib/company-settings.ts", root), "utf8"),
    readFile(new URL("app/api/demo-action/route.ts", root), "utf8"),
    readFile(new URL("app/api/demo-login/route.ts", root), "utf8"),
  ]);
  assert.match(layout, /Production data connection required/);
  assert.match(layout, /company\.demoMode/);
  assert.match(companySettings, /process\.env\.DEMO_MODE/);
  assert.match(actionRoute, /DEMO_MODE === "false"/);
  assert.match(loginRoute, /DEMO_MODE === "false"/);
});

test("server-renders the synthetic employee directory", async () => {
  const response = await render("/employees");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Employee directory/);
  assert.match(html, /Demo records are entirely synthetic/);
  assert.match(html, /SIT-0001/);
  assert.match(html, /Bandhan/);
});

test("renders Bandhan demo login and protects Demo Control Center", async () => {
  const [login, control, payroll] = await Promise.all([
    render("/login"),
    render("/demo-control"),
    render("/modules/payroll"),
  ]);
  assert.equal(login.status, 200);
  const loginHtml = await login.text();
  assert.match(loginHtml, /Welcome, Bandhan/);
  assert.match(loginHtml, /SYSTEM_ADMIN/);
  assert.equal(control.status, 307);
  assert.match(control.headers.get("location") ?? "", /\/login$/);
  assert.equal(payroll.status, 200);
  assert.match(await payroll.text(), /BDT payroll preview/);
});

test("server-renders the central biometric attendance module", async () => {
  const [overview, devices, monitor, enrollment, raw, errors] = await Promise.all([
    render("/attendance"),
    render("/attendance/devices"),
    render("/attendance/live-monitor"),
    render("/attendance/enrollment"),
    render("/attendance/raw-events"),
    render("/attendance/errors"),
  ]);

  for (const response of [overview, devices, monitor, enrollment, raw, errors]) {
    assert.equal(response.status, 200);
  }

  assert.match(await overview.text(), /Attendance command center/);
  assert.match(await devices.text(), /Central device registry/);
  assert.match(await monitor.text(), /Live attendance events/);
  assert.match(await enrollment.text(), /One identity across every device/);
  assert.match(await raw.text(), /Immutable raw evidence/);
  assert.match(await errors.text(), /Integration error center/);
});

test("server-renders branded printable HR documents and a payslip", async () => {
  const [payslip, appointment, salary, experience, notice] = await Promise.all([
    render("/documents/payslip"),
    render("/documents/appointment-letter"),
    render("/documents/salary-certificate"),
    render("/documents/experience-certificate"),
    render("/documents/notice"),
  ]);

  for (const response of [payslip, appointment, salary, experience, notice]) {
    assert.equal(response.status, 200);
  }

  const payslipHtml = await payslip.text();
  assert.match(payslipHtml, /Payslip/);
  assert.match(payslipHtml, /System IT HRM/);
  assert.match(payslipHtml, /BDT 62,880/);
  assert.match(payslipHtml, /Print \/ Save PDF/);
});

test("ships security foundations without starter artifacts or secret values", async () => {
  const [packageJson, rls, demoRls, environment, seed] = await Promise.all([
    readFile(new URL("package.json", root), "utf8"),
    readFile(
      new URL("supabase/migrations/202607270002_row_level_security.sql", root),
      "utf8",
    ),
    readFile(new URL("supabase/migrations/202608110002_system_it_demo_support.sql", root), "utf8"),
    readFile(new URL(".env.example", root), "utf8"),
    readFile(new URL("supabase/seed.sql", root), "utf8"),
  ]);

  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(packageJson, /@supabase\/ssr/);
  assert.match(rls, /enable row level security/g);
  assert.match(rls, /current_user_has_permission/);
  assert.match(rls, /user_id <> auth\.uid\(\)/);
  assert.match(demoRls, /enable row level security/g);
  assert.match(demoRls, /link_system_it_demo_admin/);
  assert.match(seed, /SYSTEM_ADMIN/);
  assert.match(seed, /DEMO \/ SIMULATED DEVICE/);
  assert.match(environment, /NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=/);
  assert.doesNotMatch(environment, /SUPABASE_SERVICE_ROLE_KEY=\S+/);
  assert.doesNotMatch(environment, /eyJ[A-Za-z0-9_-]{20,}/);

  await assert.rejects(access(new URL("app/_sites-preview/SkeletonPreview.tsx", root)));
});
