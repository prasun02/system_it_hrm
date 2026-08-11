begin;

create type public.attendance_device_status as enum (
  'online', 'offline', 'connecting', 'authentication_failed',
  'synchronization_error', 'time_mismatch', 'configuration_error', 'disabled'
);

create type public.attendance_sync_status as enum ('synced', 'pending', 'failed', 'not_assigned');
create type public.attendance_processing_status as enum ('pending', 'processed', 'failed', 'unmatched', 'ignored');
create type public.integration_issue_status as enum ('open', 'investigating', 'resolved', 'closed');

create table public.attendance_device_models (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  integration_type text not null,
  capabilities jsonb not null default jsonb_build_object(
    'read_events', 'unknown',
    'employee_sync', 'unknown',
    'face_sync', 'unknown',
    'fingerprint_sync', 'unknown',
    'time_sync', 'unknown',
    'remote_door_control', 'disabled'
  ),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (brand, model, integration_type)
);

create table public.attendance_devices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  branch_id uuid not null references public.branches(id),
  model_id uuid references public.attendance_device_models(id),
  device_code text not null,
  name text not null,
  office_location text not null,
  device_group text,
  attendance_zone text,
  serial_number text,
  mac_address macaddr,
  ip_address inet,
  port integer check (port between 1 and 65535),
  connection_method text not null,
  device_username_reference text,
  integration_type text not null,
  firmware_version text,
  status public.attendance_device_status not null default 'connecting',
  sync_status public.attendance_sync_status not null default 'pending',
  time_sync_status text not null default 'unknown',
  last_communication_at timestamptz,
  last_attendance_received_at timestamptz,
  last_employee_sync_at timestamptz,
  device_time_at_last_check timestamptz,
  time_difference_seconds integer,
  employee_count integer not null default 0 check (employee_count >= 0),
  attendance_event_count bigint not null default 0 check (attendance_event_count >= 0),
  storage_status text,
  capability_overrides jsonb not null default '{}'::jsonb,
  offline_after_seconds integer not null default 300 check (offline_after_seconds between 30 and 86400),
  is_simulated boolean not null default false,
  notes text,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, device_code),
  unique nulls not distinct (company_id, serial_number)
);

-- Passwords and tokens are stored by a managed secret service. This table only
-- holds opaque references and is protected by its own high-privilege policy.
create table private.attendance_device_credentials (
  device_id uuid primary key references public.attendance_devices(id) on delete cascade,
  username_secret_reference text,
  password_secret_reference text not null,
  certificate_secret_reference text,
  rotated_at timestamptz,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table public.employee_attendance_identities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null references public.employee_profiles(id),
  machine_user_id text not null,
  card_number_encrypted text,
  face_registration_status text not null default 'not_registered',
  fingerprint_registration_status text not null default 'not_registered',
  last_device_sync_at timestamptz,
  sync_status public.attendance_sync_status not null default 'pending',
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, employee_id),
  unique (company_id, machine_user_id)
);

create table public.employee_device_assignments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null references public.employee_profiles(id),
  device_id uuid not null references public.attendance_devices(id),
  valid_from timestamptz,
  valid_until timestamptz,
  sync_status public.attendance_sync_status not null default 'pending',
  last_sync_at timestamptz,
  last_error text,
  assigned_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, device_id),
  check (valid_until is null or valid_from is null or valid_until >= valid_from)
);

create table public.employee_branch_attendance_assignments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null references public.employee_profiles(id),
  branch_id uuid not null references public.branches(id),
  valid_from date not null,
  valid_until date not null,
  policy text not null default 'accept',
  reason text,
  approved_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (valid_until >= valid_from)
);

create table public.attendance_import_batches (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  provider text not null,
  source_filename text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  event_count integer not null default 0,
  failed_count integer not null default 0,
  status text not null default 'running',
  created_by uuid references auth.users(id)
);

create table public.raw_attendance_events (
  id bigint generated always as identity primary key,
  event_id uuid not null default gen_random_uuid() unique,
  company_id uuid not null references public.companies(id),
  device_id uuid references public.attendance_devices(id),
  branch_id uuid not null references public.branches(id),
  employee_machine_id text not null,
  employee_id uuid references public.employee_profiles(id),
  event_timestamp timestamptz not null,
  device_timestamp timestamptz,
  server_received_timestamp timestamptz not null default now(),
  authentication_method text not null,
  event_type text not null,
  verification_result text,
  source text not null,
  import_batch_id uuid references public.attendance_import_batches(id),
  processing_status public.attendance_processing_status not null default 'pending',
  raw_device_reference text,
  duplicate_key text not null,
  duplicate_of_event_id bigint references public.raw_attendance_events(id),
  is_duplicate boolean not null default false,
  is_simulated boolean not null default false,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  check ((is_duplicate and duplicate_of_event_id is not null) or not is_duplicate)
);

-- Processing state is mutable without changing the immutable device evidence.
create table public.attendance_event_processing (
  raw_event_id bigint primary key references public.raw_attendance_events(id),
  company_id uuid not null references public.companies(id),
  mapped_employee_id uuid references public.employee_profiles(id),
  processing_status public.attendance_processing_status not null default 'pending',
  daily_record_id uuid,
  processing_attempts integer not null default 0,
  last_error text,
  investigation_note text,
  processed_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.attendance_daily_records (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null references public.employee_profiles(id),
  attendance_date date not null,
  shift_id uuid references public.shifts(id),
  attendance_branch_id uuid references public.branches(id),
  first_punch_at timestamptz,
  last_punch_at timestamptz,
  working_minutes integer check (working_minutes >= 0),
  late_minutes integer not null default 0 check (late_minutes >= 0),
  early_exit_minutes integer not null default 0 check (early_exit_minutes >= 0),
  potential_overtime_minutes integer not null default 0 check (potential_overtime_minutes >= 0),
  attendance_status text not null,
  cross_branch_status text,
  data_quality_status text not null default 'complete',
  calculated_at timestamptz not null default now(),
  calculation_version text not null,
  corrected_by uuid references auth.users(id),
  correction_reason text,
  updated_at timestamptz not null default now(),
  unique (company_id, employee_id, attendance_date)
);

alter table public.attendance_event_processing
add constraint attendance_event_processing_daily_record_fk
foreign key (daily_record_id) references public.attendance_daily_records(id);

create table public.attendance_device_commands (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  device_id uuid not null references public.attendance_devices(id),
  employee_id uuid references public.employee_profiles(id),
  requested_by uuid references auth.users(id),
  command text not null,
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  result text not null default 'queued',
  provider_reference text,
  error_message text
);

create table public.attendance_integration_errors (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  device_id uuid references public.attendance_devices(id),
  raw_event_id bigint references public.raw_attendance_events(id),
  employee_id uuid references public.employee_profiles(id),
  error_type text not null,
  severity text not null,
  message text not null,
  retry_count integer not null default 0,
  status public.integration_issue_status not null default 'open',
  assigned_to uuid references auth.users(id),
  resolution_note text,
  occurred_at timestamptz not null default now(),
  last_retried_at timestamptz,
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id)
);

create table public.attendance_device_alerts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  device_id uuid not null references public.attendance_devices(id),
  alert_type text not null,
  message text not null,
  last_communication_at timestamptz,
  recipients text[] not null default '{}',
  acknowledged_at timestamptz,
  acknowledged_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index attendance_devices_branch_status_idx on public.attendance_devices (company_id, branch_id, status) where deleted_at is null;
create index attendance_devices_last_communication_idx on public.attendance_devices (company_id, last_communication_at) where status <> 'disabled' and deleted_at is null;
create index employee_attendance_machine_idx on public.employee_attendance_identities (company_id, machine_user_id);
create index employee_device_sync_idx on public.employee_device_assignments (company_id, sync_status, device_id);
create index employee_branch_assignment_dates_idx on public.employee_branch_attendance_assignments (employee_id, valid_from, valid_until);
create index raw_attendance_processing_idx on public.raw_attendance_events (company_id, processing_status, server_received_timestamp);
create index raw_attendance_employee_time_idx on public.raw_attendance_events (employee_id, event_timestamp) where employee_id is not null and not is_duplicate;
create index raw_attendance_duplicate_key_idx on public.raw_attendance_events (company_id, duplicate_key);
create index attendance_event_processing_queue_idx on public.attendance_event_processing (company_id, processing_status, updated_at);
create index daily_attendance_branch_date_idx on public.attendance_daily_records (company_id, attendance_branch_id, attendance_date);
create index attendance_errors_open_idx on public.attendance_integration_errors (company_id, status, occurred_at desc) where status in ('open', 'investigating');
create index attendance_alerts_device_created_idx on public.attendance_device_alerts (device_id, created_at desc);

create trigger attendance_models_set_updated_at before update on public.attendance_device_models for each row execute function private.set_updated_at();
create trigger attendance_devices_set_updated_at before update on public.attendance_devices for each row execute function private.set_updated_at();
create trigger attendance_identities_set_updated_at before update on public.employee_attendance_identities for each row execute function private.set_updated_at();
create trigger attendance_assignments_set_updated_at before update on public.employee_device_assignments for each row execute function private.set_updated_at();
create trigger attendance_daily_set_updated_at before update on public.attendance_daily_records for each row execute function private.set_updated_at();
create trigger attendance_event_processing_set_updated_at before update on public.attendance_event_processing for each row execute function private.set_updated_at();

create or replace function private.prevent_raw_attendance_mutation()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  raise exception 'Raw attendance events are immutable; record processing outcomes separately';
end;
$$;

create trigger raw_attendance_immutable before update or delete on public.raw_attendance_events
for each row execute function private.prevent_raw_attendance_mutation();

insert into public.permissions (key, module, description) values
  ('VIEW_ATTENDANCE_DEVICES', 'attendance', 'View attendance devices and health'),
  ('ADD_ATTENDANCE_DEVICE', 'attendance', 'Register attendance devices'),
  ('EDIT_ATTENDANCE_DEVICE', 'attendance', 'Edit attendance devices'),
  ('DELETE_ATTENDANCE_DEVICE', 'attendance', 'Disable or remove attendance devices'),
  ('SYNC_EMPLOYEE_DEVICE', 'attendance', 'Send capability-aware employee commands'),
  ('VIEW_RAW_ATTENDANCE', 'attendance', 'View immutable raw attendance events'),
  ('PROCESS_ATTENDANCE', 'attendance', 'Process raw events into attendance'),
  ('CORRECT_ATTENDANCE', 'attendance', 'Correct processed attendance with reason'),
  ('VIEW_DEVICE_ERRORS', 'attendance', 'View device and integration errors'),
  ('MANAGE_DEVICE_INTEGRATION', 'attendance', 'Manage integration configuration and retries'),
  ('VIEW_DEVICE_CREDENTIALS', 'attendance', 'Access protected credential references')
on conflict (key) do nothing;

alter table public.attendance_device_models enable row level security;
alter table public.attendance_devices enable row level security;
alter table public.employee_attendance_identities enable row level security;
alter table public.employee_device_assignments enable row level security;
alter table public.employee_branch_attendance_assignments enable row level security;
alter table public.attendance_import_batches enable row level security;
alter table public.raw_attendance_events enable row level security;
alter table public.attendance_event_processing enable row level security;
alter table public.attendance_daily_records enable row level security;
alter table public.attendance_device_commands enable row level security;
alter table public.attendance_integration_errors enable row level security;
alter table public.attendance_device_alerts enable row level security;
alter table private.attendance_device_credentials enable row level security;

create policy attendance_models_read on public.attendance_device_models for select to authenticated using (public.current_user_has_permission('VIEW_ATTENDANCE_DEVICES'));
create policy attendance_models_manage on public.attendance_device_models for all to authenticated using (public.current_user_has_permission('MANAGE_DEVICE_INTEGRATION')) with check (public.current_user_has_permission('MANAGE_DEVICE_INTEGRATION'));
create policy attendance_devices_read on public.attendance_devices for select to authenticated using (private.same_company(company_id) and deleted_at is null and public.current_user_has_permission('VIEW_ATTENDANCE_DEVICES'));
create policy attendance_devices_add on public.attendance_devices for insert to authenticated with check (private.same_company(company_id) and public.current_user_has_permission('ADD_ATTENDANCE_DEVICE'));
create policy attendance_devices_edit on public.attendance_devices for update to authenticated using (private.same_company(company_id) and public.current_user_has_permission('EDIT_ATTENDANCE_DEVICE')) with check (private.same_company(company_id) and public.current_user_has_permission('EDIT_ATTENDANCE_DEVICE'));
create policy attendance_devices_delete on public.attendance_devices for delete to authenticated using (private.same_company(company_id) and public.current_user_has_permission('DELETE_ATTENDANCE_DEVICE'));
create policy attendance_credentials_privileged on private.attendance_device_credentials for all to authenticated
using (
  public.current_user_has_permission('VIEW_DEVICE_CREDENTIALS')
  and exists (select 1 from public.attendance_devices d where d.id = device_id and private.same_company(d.company_id))
)
with check (
  public.current_user_has_permission('VIEW_DEVICE_CREDENTIALS')
  and exists (select 1 from public.attendance_devices d where d.id = device_id and private.same_company(d.company_id))
);
create policy attendance_identities_read on public.employee_attendance_identities for select to authenticated using (private.same_company(company_id) and (public.current_user_has_permission('VIEW_ATTENDANCE_DEVICES') or public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE')));
create policy attendance_identities_manage on public.employee_attendance_identities for all to authenticated using (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE')) with check (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE'));
create policy employee_device_assignments_manage on public.employee_device_assignments for all to authenticated using (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE')) with check (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE'));
create policy employee_branch_assignments_manage on public.employee_branch_attendance_assignments for all to authenticated using (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE')) with check (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE'));
create policy attendance_import_batches_read on public.attendance_import_batches for select to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_RAW_ATTENDANCE'));
create policy raw_attendance_read on public.raw_attendance_events for select to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_RAW_ATTENDANCE'));
create policy attendance_event_processing_read on public.attendance_event_processing for select to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_RAW_ATTENDANCE'));
create policy attendance_event_processing_manage on public.attendance_event_processing for all to authenticated using (private.same_company(company_id) and public.current_user_has_permission('PROCESS_ATTENDANCE')) with check (private.same_company(company_id) and public.current_user_has_permission('PROCESS_ATTENDANCE'));
create policy daily_attendance_read on public.attendance_daily_records for select to authenticated using (private.same_company(company_id) and (public.current_user_has_permission('PROCESS_ATTENDANCE') or public.current_user_has_permission('reports.read')));
create policy daily_attendance_process on public.attendance_daily_records for insert to authenticated with check (private.same_company(company_id) and public.current_user_has_permission('PROCESS_ATTENDANCE'));
create policy daily_attendance_correct on public.attendance_daily_records for update to authenticated using (private.same_company(company_id) and public.current_user_has_permission('CORRECT_ATTENDANCE')) with check (private.same_company(company_id) and public.current_user_has_permission('CORRECT_ATTENDANCE'));
create policy device_commands_read on public.attendance_device_commands for select to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_DEVICE_ERRORS'));
create policy device_commands_create on public.attendance_device_commands for insert to authenticated with check (private.same_company(company_id) and public.current_user_has_permission('SYNC_EMPLOYEE_DEVICE') and requested_by = auth.uid());
create policy integration_errors_read on public.attendance_integration_errors for select to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_DEVICE_ERRORS'));
create policy integration_errors_manage on public.attendance_integration_errors for update to authenticated using (private.same_company(company_id) and public.current_user_has_permission('MANAGE_DEVICE_INTEGRATION')) with check (private.same_company(company_id) and public.current_user_has_permission('MANAGE_DEVICE_INTEGRATION'));
create policy attendance_alerts_read on public.attendance_device_alerts for select to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_DEVICE_ERRORS'));
create policy attendance_alerts_ack on public.attendance_device_alerts for update to authenticated using (private.same_company(company_id) and public.current_user_has_permission('VIEW_DEVICE_ERRORS')) with check (private.same_company(company_id) and public.current_user_has_permission('VIEW_DEVICE_ERRORS'));

grant select, insert, update on public.attendance_device_models to authenticated;
grant select, insert, update, delete on public.attendance_devices to authenticated;
grant select, insert, update on public.employee_attendance_identities to authenticated;
grant select, insert, update, delete on public.employee_device_assignments to authenticated;
grant select, insert, update, delete on public.employee_branch_attendance_assignments to authenticated;
grant select on public.attendance_import_batches, public.raw_attendance_events to authenticated;
grant select, insert, update on public.attendance_event_processing to authenticated;
grant select, insert, update on public.attendance_daily_records to authenticated;
grant select, insert on public.attendance_device_commands to authenticated;
grant select, update on public.attendance_integration_errors, public.attendance_device_alerts to authenticated;
grant select, insert, update on private.attendance_device_credentials to authenticated;

commit;
