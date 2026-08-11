# System IT HRM deployment guide

## 1. Local setup

Clone the repository, copy `.env.example` to `.env.local`, provide environment values, then run `npm install` and `npm run dev`. Never commit `.env.local`.

## 2. Required software

- Node.js 22.13 or newer and npm
- Git
- Supabase CLI for repeatable database setup
- A Supabase project
- Vercel, OpenAI Sites, or another compatible host

## 3. Supabase project setup

Create a fresh Supabase project in the required region. Record its project URL, publishable key, and server-only service-role key. Configure Auth email login. Do not expose the service-role key in the browser.

## 4. Environment variables

Public values: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_COMPANY_NAME`, and `NEXT_PUBLIC_TIMEZONE`.

Server-only values: `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_SESSION_SECRET`, and `DEMO_MODE`. Generate a long random `DEMO_SESSION_SECRET`; do not reuse a password. For this demonstration use `DEMO_MODE=true`, `NEXT_PUBLIC_APP_NAME=System IT HRM`, `NEXT_PUBLIC_COMPANY_NAME=System IT`, and `NEXT_PUBLIC_TIMEZONE=Asia/Dhaka`.

## 5. Database migration commands

Link the Supabase CLI to the project, review every SQL file, back up an existing database, then run:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

All schema, index, trigger, immutable-event and RLS changes live in `supabase/migrations`.

## 6. Demo seed commands

Only in a non-production demo project:

```bash
supabase db reset
```

Alternatively run `supabase/seed.sql` from the SQL editor after applying migrations. The seed is reproducible and creates System IT, five branches, ten departments, twenty-plus designations, four shifts, 100 fictional employees, seven simulated devices, three months of raw attendance, the 11 August dashboard state, and cross-module demo records.

## 7. Bandhan administrator creation

Create `bandhan@systemit.demo` in Supabase Authentication. Generate a temporary password outside source control, deliver it privately, and require a change on first sign-in. Copy the Auth user UUID into `supabase/admin/link-bandhan.sql`, then run that file from a trusted SQL editor/service-role session. It links employee `SIT-0001`, activates `SYSTEM_ADMIN`, and writes an audit event. No password is seeded.

## 8. GitHub deployment

Create a private GitHub repository, review the staged files for secrets, push the validated branch, enable branch protection, and keep environment files excluded. Add CI steps for install, lint, TypeScript validation, build and tests. Never push Supabase service-role values or device credentials.

## 9. Vercel deployment

Import the private repository into Vercel, configure the environment variables separately for Preview and Production, use the project’s build command, and deploy. Set the production Supabase URL/publishable key and server-only secrets in Vercel Settings. Update `NEXT_PUBLIC_APP_URL` to the final HTTPS URL.

## 10. Demo reset procedure

The UI’s Reset Demo Data command returns the simulator to its seeded presentation state and logs the action. For a full database reset, use a dedicated Supabase demo project, run `supabase db reset`, recreate the Auth user, and rerun `supabase/admin/link-bandhan.sql`. Never run a destructive reset against production.

## 11. Demo account information

- Name: Bandhan
- Company: System IT
- Role: System Administrator
- Role code: `SYSTEM_ADMIN`
- Email: `bandhan@systemit.demo`
- Status: Active

The public demonstration’s `/login` page starts a signed, HTTP-only demo session without publishing a password. A real Supabase Auth password is created and delivered separately when persistent login is required.

## 12. Production conversion instructions

Set `DEMO_MODE=false`, remove the demo seed from the deployment process, rotate/remove the demo session secret, disable demo credentials and simulator routes, create real authorized users, provide verified company contact details/logo, validate every RLS policy with separate accounts, configure retention/backup policies, and complete privacy/legal review. Production must not depend on `supabase/seed.sql` or in-code synthetic records.

## 13. Actual attendance-device integration checklist

1. Confirm each exact terminal model, firmware and supported capability.
2. Choose ISAPI, vendor SDK, central platform, middleware or scheduled import per model.
3. Establish VPN/private WAN/approved gateway connectivity; do not expose terminals publicly.
4. Store credentials in an approved secret manager and retain only opaque references.
5. Deploy an idempotent integration worker and durable queue with retry/dead-letter monitoring.
6. Test clock drift, duplicate delivery, offline storage/recovery, employee sync, cross-branch attendance and unknown identities.
7. Keep biometric templates in the terminal/platform unless transmission is explicitly authorized.
8. Audit every administrative device command and obtain organizational/legal approval.

## 14. Troubleshooting

- Blank data: confirm migrations, seed and Supabase environment values.
- Login not persistent: verify Auth user creation, UUID linking and cookie/HTTPS settings.
- Demo controls disabled: confirm `DEMO_MODE=true` on the server and redeploy.
- 401 from demo actions: return to `/login` and start a new demo session.
- Supabase permission error: verify `SYSTEM_ADMIN` role assignment and RLS tests.
- Device remains offline: inspect the secure network path, integration worker and error center; never mark employees absent solely because a device is offline.
- Build error: use the required Node version, reinstall from the lockfile, then run lint, TypeScript validation, build and tests.

