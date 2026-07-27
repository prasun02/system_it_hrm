# Database relationships

## Organization

- `companies` owns branches, departments, designations, job grades, shifts, roles, settings, employees, documents, and audit logs.
- `branches` and `departments` organize employees; departments support parent-child structure.
- `employee_profiles` references branch, department, designation, grade, shift, and an optional reporting manager.

## Identity and authorization

- Supabase `auth.users` identifies signed-in people.
- `employee_profiles.auth_user_id` connects a user to their employee record.
- `user_roles` connects a user to company and optional department scope.
- `role_permissions` connects roles to atomic permissions.

## Employee detail

`employee_contacts`, `employee_emergency_contacts`, `employee_education`, `employee_experience`, `employee_bank_accounts`, `employee_documents`, `employee_employment_history`, and `onboarding_checklists` all reference `employee_profiles`.

Protected values are split into separate tables so common directory queries cannot accidentally return personal, bank, or document data.

## Audit

`audit_logs` is append-only for application users. Triggers on employee profiles, documents, and settings record old and new JSON values, actor identity, module, record, and timestamp. Network metadata can be appended by server-side handlers where available.

## Soft deletion

Important records use `deleted_at`. Normal RLS policies exclude archived rows and do not grant physical delete rights. Audit records are never editable by authenticated application users.

## Index strategy

Partial indexes target active rows and frequent filters: company/status, department/status, reporting manager, contract expiry, document expiry, user roles, employment history, and audit chronology.
