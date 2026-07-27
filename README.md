# PeopleAxis HRM

PeopleAxis is a secure, responsive Human Resource Management application designed for a company of approximately 100 employees. This repository contains the completed Phase 1 foundation: organization setup, role-aware navigation, management dashboard, employee directory and profiles, employee documents, onboarding status, company settings, audit history, Supabase migrations, Row Level Security, and 100 synthetic demo employees.

## Technology

- Next.js App Router with TypeScript
- Tailwind CSS and reusable product components
- Supabase PostgreSQL, Auth, and private Storage
- Row Level Security enforced in the database
- Zod validation for server inputs
- Cloudflare-compatible Vinext build for OpenAI Sites hosting

## Project structure

```text
app/                      Routes, layouts, and product pages
components/               Reusable shell, tables, forms, and UI primitives
lib/
  auth/                   Server-side authorization guards
  supabase/               Browser and server Supabase clients
  types/                  Database record types
  validation/             Zod input schemas
supabase/
  migrations/             PostgreSQL schema, RLS, and Storage policies
  seed.sql                100 synthetic employee records and setup data
docs/                     Architecture, access, operations, and user guides
tests/                    Render and security foundation tests
```

## Local setup

1. Install Node.js 22.13 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Create a Supabase project and copy its URL and anon key into `.env.local`.
5. Apply the migrations in filename order using the Supabase CLI or SQL editor.
6. Apply `supabase/seed.sql`.
7. Start the application with `npm run dev`.

The UI runs with synthetic preview data without Supabase. Persistent writes and real sign-in require the environment values and database setup.

## Supabase migrations

With the Supabase CLI linked to a development project:

```bash
supabase db push
supabase db seed
```

Never run an unreviewed migration against production. Take a backup first and validate RLS with separate test users for every role.

## Demo administrator

Create an Auth user in Supabase, then link it through a trusted server-side/admin session:

```sql
update public.employee_profiles
set auth_user_id = '<auth-user-uuid>'
where employee_number = 'PX-0001';

insert into public.user_roles (user_id, role_id, company_id)
select
  '<auth-user-uuid>'::uuid,
  role.id,
  company.id
from public.roles role
join public.companies company on company.id = role.company_id
where company.slug = 'peopleaxis-demo'
  and role.key = 'super_admin';
```

Do not expose the Supabase service-role key to the browser. Initial admin assignment must run from the Supabase dashboard, a controlled migration, or a trusted server script.

## Verification

```bash
npm run lint
npm run build
npm test
```

See [docs/TESTING.md](docs/TESTING.md) for the role-isolation checklist and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for production configuration.

## Development phases

Phase 1 is implemented in this repository. Attendance and leave follow in Phase 2; payroll in Phase 3; lifecycle and assets in Phase 4; performance and recruitment in Phase 5; and advanced HR workflows in Phase 6. See [docs/PHASE_PLAN.md](docs/PHASE_PLAN.md).
