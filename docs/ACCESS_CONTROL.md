# Access-control guide

The database starts from denial: enabling RLS without a matching policy produces no access.

| Role | Scope | Phase 1 access |
| --- | --- | --- |
| Super Admin | Company | All setup, employee, document, role, audit, and report permissions |
| Management | Company | Company-wide employee summary, protected fields where justified, documents, audit, reports |
| HR Admin | Company | Create and update employees, protected fields, documents, audit, reports |
| Payroll Officer | Company | Employee directory, protected bank information, reports |
| Department Head | Assigned department | Team directory and reports only |
| Employee | Self | Own profile and permitted own documents |
| Attendance Operator | Company directory | Basic employee directory only |

## Rules enforced in SQL

- Company data must match the current user’s company.
- A department head can read only employees in the same department.
- An employee can read only the profile linked to their Auth identity.
- Protected personal contacts require self access or `employees.read_sensitive`.
- Bank accounts require `bank.read`.
- Documents require both `documents.read` and employee scope.
- Users cannot grant or revoke their own role assignment.
- Audit logs require `audit.read` and cannot be changed.
- Storage paths must start with the current company and employee UUID.

## Testing roles

Use separate Auth accounts. Never test role isolation by only changing client-side role labels. For every table, test the Supabase REST endpoint or SQL session as the user and verify both permitted and denied records.
