# Deployment guide

## Supabase

1. Create separate development, staging, and production projects.
2. Enable email/password or the approved company identity provider.
3. Apply the three migrations in filename order.
4. Load `supabase/seed.sql` only in development or demonstration environments.
5. Create the first administrator in Supabase Auth and assign the `super_admin` role using the trusted SQL in the README.
6. Confirm the `employee-documents` bucket is private.
7. Test every RLS role before connecting production users.

## Application

Set these production values in the hosting platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL`
- `SUPABASE_SERVICE_ROLE_KEY` only if a reviewed server-only administrative workflow requires it

Build with `npm run build`. Do not place secrets in `.openai/hosting.json`, source control, client bundles, or values prefixed with `NEXT_PUBLIC_`.

## Production checklist

- Custom domain and TLS are active.
- Supabase redirect URLs match the production domain.
- RLS is enabled on every public table.
- Storage buckets are private.
- A department-head account cannot read another department.
- An employee account cannot read another employee.
- A payroll account can read bank data but not disciplinary data.
- An audit viewer can read but not modify logs.
- Error monitoring and backup alerts are configured.
- Demo users and synthetic seed data are absent unless explicitly required.
