# Central biometric attendance

## Scope

The attendance module centralizes devices and attendance evidence from every branch while preserving one permanent HRM identity per employee. The application includes a hardware-free demonstration; production terminals connect only through a trusted attendance integration service.

## Production topology

```text
Attendance terminals
  -> site-to-site VPN, private WAN, or approved secure gateway
  -> attendance integration service
  -> durable event queue
  -> attendance processor
  -> Supabase PostgreSQL
  -> role-aware System IT HRM dashboards
```

The browser must never connect directly to an attendance terminal. Terminal passwords, tokens, and client certificates belong in an approved secret manager. `private.attendance_device_credentials` stores opaque secret references only and requires `VIEW_DEVICE_CREDENTIALS`.

## Adapter boundary

`lib/attendance/providers.ts` defines the `AttendanceProvider` contract. Hikvision ISAPI, Hikvision SDK/HikCentral, middleware, CSV, manual import, and future providers implement this contract without changing the attendance processor or UI.

Every device model has an explicit capability matrix. Before issuing employee sync, face sync, fingerprint sync, or device-time commands, the integration service must call `requireCapability`. Remote door control is disabled for the HRM by default.

## Event safety rules

- `raw_attendance_events` is immutable database evidence. An update/delete trigger rejects mutation.
- `attendance_event_processing` stores mapping, retry, duplicate, investigation, and processing state without changing raw evidence.
- Duplicate keys combine device, machine identity, event timestamp, device reference, and authentication method. Duplicate rows remain available for diagnostics but are excluded from daily calculation.
- All verified punches remain in the raw log. Daily processing derives first-in, last-out, and intermediate punches according to policy; it never creates one attendance day per punch.
- A device outage produces `attendance_data_pending`, never an automatic absence decision. When connectivity recovers, queued events are ingested, deduplicated, processed, and the affected daily records are recalculated.
- Device/server time mismatch creates an alert. Historical device timestamps are never silently rewritten.
- An unmatched machine identity stays in the investigation queue. Mapping it to an existing employee updates processing state; it does not edit the original event or create another employee.

## Identity and cross-branch work

`employee_attendance_identities` maps a permanent HRM employee to one company-wide machine identity. `employee_device_assignments` controls device enrollment, and `employee_branch_attendance_assignments` provides time-bounded cross-branch access. Attendance retains both the home branch and attendance branch so policy can accept, warn, or request verification without rejecting the punch.

## Authorization

Attendance permissions are separate from general HR permissions:

- `VIEW_ATTENDANCE_DEVICES`
- `ADD_ATTENDANCE_DEVICE`
- `EDIT_ATTENDANCE_DEVICE`
- `DELETE_ATTENDANCE_DEVICE`
- `SYNC_EMPLOYEE_DEVICE`
- `VIEW_RAW_ATTENDANCE`
- `PROCESS_ATTENDANCE`
- `CORRECT_ATTENDANCE`
- `VIEW_DEVICE_ERRORS`
- `MANAGE_DEVICE_INTEGRATION`
- `VIEW_DEVICE_CREDENTIALS`

Super Admin receives all permissions. Management receives read-only system health and diagnostics. HR Admin can manage enrollment and attendance processing but cannot manage integrations or credentials. Attendance Operator receives limited device, raw event, processing, and error visibility.

## Demonstration

All devices and events in the preview UI are synthetic and labeled `DEMO`. The scenario covers a face check-in, a late fingerprint check-in, a branch device outage, protected pending attendance, reconnection, deduplication, and automatic recalculation. No physical device or real biometric template is required.

## Production readiness checklist

1. Confirm the exact terminal model and supported integration method with the vendor.
2. Establish VPN/private connectivity and prevent unnecessary public exposure.
3. Provision a server-side secret manager and least-privilege integration identity.
4. Apply the attendance migration, seed permissions, and validate RLS with separate role accounts.
5. Deploy a durable event queue with idempotent workers and monitored dead-letter handling.
6. Configure offline and time-difference thresholds per branch.
7. Obtain organizational and legal authorization for biometric processing and retention.
8. Run outage, duplicate, clock-drift, unmatched-identity, and cross-branch acceptance tests before payroll use.
