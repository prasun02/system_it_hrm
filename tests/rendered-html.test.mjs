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

test("server-renders the PeopleAxis management dashboard", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>PeopleAxis HRM<\/title>/i);
  assert.match(html, /Good afternoon, Ayesha/);
  assert.match(html, /System-generated indicator/);
  assert.match(html, /Total employees/);
  assert.match(html, /Workforce availability/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("server-renders the synthetic employee directory", async () => {
  const response = await render("/employees");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Employee directory/);
  assert.match(html, /Demo records are entirely synthetic/);
  assert.match(html, /PX-0001/);
  assert.match(html, /Samira Noor/);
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

test("ships security foundations without starter artifacts or secret values", async () => {
  const [packageJson, rls, environment] = await Promise.all([
    readFile(new URL("package.json", root), "utf8"),
    readFile(
      new URL("supabase/migrations/202607270002_row_level_security.sql", root),
      "utf8",
    ),
    readFile(new URL(".env.example", root), "utf8"),
  ]);

  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(packageJson, /@supabase\/ssr/);
  assert.match(rls, /enable row level security/g);
  assert.match(rls, /current_user_has_permission/);
  assert.match(rls, /user_id <> auth\.uid\(\)/);
  assert.doesNotMatch(environment, /eyJ[A-Za-z0-9_-]{20,}/);

  await assert.rejects(access(new URL("app/_sites-preview/SkeletonPreview.tsx", root)));
});
