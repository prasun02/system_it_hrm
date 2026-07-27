# Testing checklist

## Automated

- `npm run lint`
- `npm run build`
- `npm test`

## Authentication and permissions

- Anonymous requests cannot read employee tables or document files.
- Employee A cannot read Employee B by list query, direct UUID, REST request, or changed URL.
- A department head sees only their assigned department.
- HR can create and update employees and documents.
- Management is read-only for technical settings.
- Payroll can read bank records only within its company.
- Attendance operators cannot read contacts, bank records, or documents.
- No user can grant themselves a role.
- Normal users cannot update or delete audit logs.

## Employee records

- Employee numbers and work emails are unique within a company.
- Contract end dates cannot precede start dates.
- Document expiry cannot precede issue date.
- Verified documents require verifier and verification time.
- Important records are archived with `deleted_at`.
- Profile completion and onboarding totals are consistent.

## Interface

- Keyboard focus is visible.
- Tables scroll on narrow screens.
- Sidebar works on desktop, tablet, and mobile.
- Search and department/status filters can be combined.
- Pagination retains filter results.
- CSV export contains only the filtered rows.
- Empty results have a clear recovery message.
- Protected values remain masked when the role lacks permission.
- Reduced-motion preferences are respected.

## Security

- Browser bundles contain no service-role key.
- HTML and form inputs are escaped and validated.
- Private storage URLs require authorization.
- Rate limits are applied to sign-in, password reset, uploads, and sensitive exports at the gateway.
- Audit entries are created for employee, document, settings, and access-control changes.
