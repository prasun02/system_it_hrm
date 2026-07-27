# Architecture

## Application boundary

The browser renders accessible, responsive product pages and submits validated requests. It may use only the public Supabase URL and anon key. Sensitive authorization decisions never rely on hidden buttons or client state.

Server components and server actions obtain the authenticated user with `supabase.auth.getUser()`, validate input with Zod, check explicit permissions, and call PostgreSQL through the signed-in user session. The Supabase service-role key is reserved for tightly controlled administrative tasks and is never imported into browser code.

PostgreSQL is the source of truth. Row Level Security applies company, department, team, and self-only scopes on every protected table. Storage objects are private and use the same employee access rules as their metadata.

## Phase 1 modules

- Company, branch, department, designation, grade, and shift setup
- Roles, permissions, and user-role assignments
- Employee identity and employment profile
- Protected contacts, emergency contacts, education, experience, and bank records
- Private document metadata and files
- Employment history and onboarding checklist
- Application settings and immutable audit log
- Management, employee directory, department, settings, and audit interfaces

## Request flow

1. Supabase Auth establishes identity.
2. A server route validates the request.
3. The application checks the requested permission for clear error handling.
4. PostgreSQL RLS independently constrains the query.
5. A database trigger records sensitive changes.
6. The response returns only fields allowed for that role.

This double enforcement means a user cannot obtain another employee’s private data by changing a URL or crafting a direct API request.

## Multi-company readiness

Every organization-owned record includes `company_id`. Uniqueness, indexes, helper functions, and RLS include that tenant boundary. Branches, departments, roles, and employee identifiers can therefore be repeated safely across companies.
