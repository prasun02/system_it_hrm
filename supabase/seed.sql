begin;

insert into public.companies (
  name,
  slug,
  address,
  email,
  phone,
  registration_number,
  currency,
  timezone
)
values (
  'System IT',
  'system-it-demo',
  '[DEMO ADDRESS — configure in Company Settings], Dhaka, Bangladesh',
  null,
  null,
  'DEMO-SIT-2026-001',
  'BDT',
  'Asia/Dhaka'
)
on conflict (slug) do nothing;

insert into public.branches (company_id, name, code, address)
select company.id, branch.name, branch.code, branch.address
from public.companies company
cross join (
  values
    ('Dhaka Head Office', 'DHK', '[DEMO BRANCH ADDRESS], Dhaka, Bangladesh'),
    ('Barishal Branch', 'BSL', '[DEMO BRANCH ADDRESS], Barishal, Bangladesh'),
    ('Chattogram Branch', 'CTG', '[DEMO BRANCH ADDRESS], Chattogram, Bangladesh'),
    ('Khulna Branch', 'KHL', '[DEMO BRANCH ADDRESS], Khulna, Bangladesh'),
    ('Rajshahi Branch', 'RAJ', '[DEMO BRANCH ADDRESS], Rajshahi, Bangladesh')
) as branch(name, code, address)
where company.slug = 'system-it-demo'
on conflict (company_id, code) do nothing;

insert into public.departments (company_id, name, code, cost_center)
select company.id, department.name, department.code, department.cost_center
from public.companies company
cross join (
  values
    ('Operations', 'OPS', 'CC-100'),
    ('Sales & Marketing', 'SAM', 'CC-200'),
    ('Technical Support', 'TEC', 'CC-300'),
    ('Accounts & Finance', 'FIN', 'CC-400'),
    ('Human Resources', 'HR', 'CC-500'),
    ('Information Technology', 'IT', 'CC-600'),
    ('Administration', 'ADM', 'CC-700'),
    ('Procurement', 'PRO', 'CC-800'),
    ('Customer Success', 'CUS', 'CC-900'),
    ('Quality Assurance', 'QA', 'CC-1000')
) as department(name, code, cost_center)
where company.slug = 'system-it-demo'
on conflict (company_id, code) do nothing;

insert into public.designations (company_id, name, code, rank_order)
select company.id, designation.name, designation.code, designation.rank_order
from public.companies company
cross join (
  values
    ('Operations Executive', 'OPX', 10),
    ('Sales Associate', 'SLA', 20),
    ('Support Engineer', 'SPE', 30),
    ('Accounts Officer', 'ACO', 40),
    ('HR Executive', 'HRE', 50),
    ('Team Lead', 'TLD', 60),
    ('Senior Executive', 'SEX', 70),
    ('Coordinator', 'COR', 80),
    ('Analyst', 'ANL', 90),
    ('Manager', 'MGR', 100),
    ('System Administrator', 'SAD', 110),
    ('Branch Manager', 'BRM', 120),
    ('Software Engineer', 'SWE', 130),
    ('QA Engineer', 'QAE', 140),
    ('Network Engineer', 'NWE', 150),
    ('Recruitment Specialist', 'REC', 160),
    ('Training Officer', 'TRO', 170),
    ('Procurement Officer', 'PCO', 180),
    ('Customer Success Executive', 'CSE', 190),
    ('Administrative Officer', 'ADO', 200),
    ('Payroll Officer', 'PYO', 210),
    ('General Manager', 'GMR', 220)
) as designation(name, code, rank_order)
where company.slug = 'system-it-demo'
on conflict (company_id, code) do nothing;

insert into public.job_grades (
  company_id,
  name,
  code,
  level,
  minimum_salary,
  maximum_salary
)
select company.id, grade.name, grade.code, grade.level, grade.minimum_salary, grade.maximum_salary
from public.companies company
cross join (
  values
    ('Entry', 'G1', 1, 25000::numeric, 40000::numeric),
    ('Associate', 'G2', 2, 40000::numeric, 65000::numeric),
    ('Professional', 'G3', 3, 65000::numeric, 95000::numeric),
    ('Senior', 'G4', 4, 95000::numeric, 140000::numeric),
    ('Leadership', 'G5', 5, 140000::numeric, 250000::numeric)
) as grade(name, code, level, minimum_salary, maximum_salary)
where company.slug = 'system-it-demo'
on conflict (company_id, code) do nothing;

insert into public.shifts (
  company_id,
  name,
  code,
  start_time,
  end_time,
  break_minutes,
  grace_minutes,
  is_night_shift
)
select company.id, shift.name, shift.code, shift.start_time, shift.end_time, shift.break_minutes, shift.grace_minutes, shift.is_night_shift
from public.companies company
cross join (
  values
    ('General', 'GEN', '09:00'::time, '18:00'::time, 60, 10, false),
    ('Early', 'EAR', '07:00'::time, '16:00'::time, 60, 10, false),
    ('Flexible', 'FLX', '08:00'::time, '17:00'::time, 60, 15, false),
    ('Night Support', 'NGT', '21:00'::time, '06:00'::time, 60, 15, true)
) as shift(name, code, start_time, end_time, break_minutes, grace_minutes, is_night_shift)
where company.slug = 'system-it-demo'
on conflict (company_id, code) do nothing;

insert into public.permissions (key, module, description)
values
  ('company.manage', 'settings', 'Manage company and organization configuration'),
  ('employees.read', 'employees', 'View all employees in the company'),
  ('employees.write', 'employees', 'Create and update employee records'),
  ('employees.read_sensitive', 'employees', 'View protected personal employee fields'),
  ('employees.read_team', 'employees', 'View employees in the assigned department'),
  ('employees.read_self', 'employees', 'View the signed-in employee profile'),
  ('documents.read', 'documents', 'View permitted employee documents'),
  ('documents.write', 'documents', 'Upload, verify and archive employee documents'),
  ('bank.read', 'payroll', 'View protected employee payment information'),
  ('roles.manage', 'security', 'Assign roles and maintain permissions'),
  ('audit.read', 'audit', 'View immutable audit events'),
  ('reports.read', 'reports', 'View authorized management reports'),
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
  ('VIEW_DEVICE_CREDENTIALS', 'attendance', 'Access protected credential references'),
  ('DEMO_CONTROL', 'demo', 'Run protected demonstration scenarios when DEMO_MODE is enabled')
on conflict (key) do nothing;

insert into public.roles (company_id, key, name, description, is_system)
select company.id, role.key, role.name, role.description, true
from public.companies company
cross join (
  values
    ('SYSTEM_ADMIN', 'System Administrator', 'Full System IT HRM and protected demo administration'),
    ('super_admin', 'Super Admin', 'Full organization and system administration'),
    ('management', 'Management', 'Company-wide decision support and reporting'),
    ('hr_admin', 'HR Admin', 'Employee records, lifecycle and HR operations'),
    ('payroll_officer', 'Accounts & Payroll Officer', 'Payroll and protected payment operations'),
    ('department_head', 'Department Head', 'Assigned team and departmental workflows'),
    ('employee', 'Employee', 'Self-service access to owned records'),
    ('attendance_operator', 'Attendance Operator', 'Attendance desk operations')
) as role(key, name, description)
where company.slug = 'system-it-demo'
on conflict (company_id, key) do nothing;

insert into public.role_permissions (role_id, permission_id)
select role.id, permission.id
from public.roles role
join public.companies company on company.id = role.company_id
cross join public.permissions permission
where company.slug = 'system-it-demo'
  and role.key in ('super_admin', 'SYSTEM_ADMIN')
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select role.id, permission.id
from public.roles role
join public.companies company on company.id = role.company_id
join public.permissions permission on permission.key = any (
  case role.key
    when 'management' then array['employees.read','employees.read_sensitive','documents.read','audit.read','reports.read','VIEW_ATTENDANCE_DEVICES','VIEW_RAW_ATTENDANCE','VIEW_DEVICE_ERRORS']
    when 'hr_admin' then array['employees.read','employees.write','employees.read_sensitive','documents.read','documents.write','audit.read','reports.read','VIEW_ATTENDANCE_DEVICES','SYNC_EMPLOYEE_DEVICE','VIEW_RAW_ATTENDANCE','PROCESS_ATTENDANCE','CORRECT_ATTENDANCE','VIEW_DEVICE_ERRORS']
    when 'payroll_officer' then array['employees.read','bank.read','reports.read']
    when 'department_head' then array['employees.read_team','reports.read']
    when 'employee' then array['employees.read_self','documents.read']
    when 'attendance_operator' then array['employees.read','VIEW_ATTENDANCE_DEVICES','VIEW_RAW_ATTENDANCE','PROCESS_ATTENDANCE','VIEW_DEVICE_ERRORS']
    else array[]::text[]
  end
)
where company.slug = 'system-it-demo'
  and role.key not in ('super_admin', 'SYSTEM_ADMIN')
on conflict do nothing;

insert into public.employee_profiles (
  company_id,
  employee_number,
  full_name,
  preferred_name,
  work_email,
  work_phone,
  branch_id,
  department_id,
  designation_id,
  job_grade_id,
  shift_id,
  employment_type,
  employment_status,
  joining_date,
  probation_end_date,
  contract_start_date,
  contract_end_date,
  profile_completion
)
select
  company.id,
  'SIT-' || lpad(sequence::text, 4, '0'),
  case when sequence = 1 then 'Bandhan' else 'Demo Employee ' || lpad(sequence::text, 3, '0') end,
  case when sequence = 1 then 'Bandhan' else 'Employee ' || lpad(sequence::text, 3, '0') end,
  (case when sequence = 1 then 'bandhan@systemit.demo' else 'employee' || lpad(sequence::text, 3, '0') || '@systemit.demo' end)::citext,
  '+880 17XX-XXX-' || lpad((1000 + sequence)::text, 4, '0'),
  (
    select id from public.branches
    where company_id = company.id
    order by code
    offset ((sequence - 1) % 5)
    limit 1
  ),
  (
    select id from public.departments
    where company_id = company.id
    order by case when sequence = 1 and code = 'IT' then 0 else 1 end, code
    offset (case when sequence = 1 then 0 else (sequence - 1) % 10 end)
    limit 1
  ),
  (
    select id from public.designations
    where company_id = company.id
    order by case when sequence = 1 and code = 'SAD' then 0 else 1 end, rank_order
    offset (case when sequence = 1 then 0 else (sequence - 1) % 22 end)
    limit 1
  ),
  (
    select id from public.job_grades
    where company_id = company.id
    order by level
    offset ((sequence - 1) % 5)
    limit 1
  ),
  (
    select id from public.shifts
    where company_id = company.id
    order by code
    offset ((sequence - 1) % 4)
    limit 1
  ),
  case
    when sequence % 13 = 0 then 'intern'::public.employment_type
    when sequence % 5 = 0 then 'contract'::public.employment_type
    else 'permanent'::public.employment_type
  end,
  case
    when sequence <= 84 then 'active'::public.employment_status
    when sequence <= 92 then 'probation'::public.employment_status
    when sequence <= 97 then 'on_leave'::public.employment_status
    else 'resigned'::public.employment_status
  end,
  date '2021-01-01' + ((sequence * 31) % 1800),
  date '2021-01-01' + ((sequence * 31) % 1800) + 180,
  case when sequence % 5 = 0 then date '2025-01-01' else null end,
  case when sequence % 5 = 0 then date '2026-12-31' else null end,
  case when sequence % 17 = 0 then 72 when sequence % 11 = 0 then 86 else 100 end
from generate_series(1, 100) as sequence
cross join public.companies company
where company.slug = 'system-it-demo'
on conflict (company_id, employee_number) do nothing;

update public.employee_profiles employee
set reporting_manager_id = (
  select manager.id
  from public.employee_profiles manager
  where manager.company_id = employee.company_id
    and manager.department_id = employee.department_id
    and manager.deleted_at is null
  order by manager.employee_number
  limit 1
)
where employee.company_id = (
  select id from public.companies where slug = 'system-it-demo'
)
and employee.employee_number not in ('SIT-0001', 'SIT-0002', 'SIT-0003', 'SIT-0004', 'SIT-0005')
and employee.reporting_manager_id is null;

insert into public.onboarding_checklists (
  employee_id,
  item_key,
  label,
  is_required,
  completed_at
)
select
  employee.id,
  item.item_key,
  item.label,
  true,
  case when employee.profile_completion = 100 then employee.created_at + interval '5 days' else null end
from public.employee_profiles employee
join public.companies company on company.id = employee.company_id
cross join (
  values
    ('profile', 'Employee profile creation'),
    ('documents', 'Document collection'),
    ('appointment_letter', 'Appointment letter'),
    ('employee_id', 'Employee ID generation'),
    ('email', 'Email account creation'),
    ('department', 'Department assignment'),
    ('manager', 'Reporting manager assignment'),
    ('attendance', 'Attendance registration'),
    ('salary', 'Salary setup'),
    ('bank', 'Bank information collection'),
    ('asset', 'Asset assignment'),
    ('orientation', 'Orientation'),
    ('policy', 'Policy acknowledgment'),
    ('training', 'Training assignment')
) as item(item_key, label)
where company.slug = 'system-it-demo'
on conflict (employee_id, item_key) do nothing;

insert into public.application_settings (company_id, setting_key, setting_value)
select company.id, setting.setting_key, setting.setting_value::jsonb
from public.companies company
cross join (
  values
    ('attendance.lock_after_payroll', 'true'),
    ('documents.expiry_alert_days', '30'),
    ('probation.alert_days', '14'),
    ('privacy.mask_sensitive_fields', 'true'),
    ('branding.app_name', '"System IT HRM"'),
    ('branding.company_name', '"System IT"'),
    ('branding.head_office', '"Dhaka Head Office"'),
    ('branding.country', '"Bangladesh"'),
    ('demo.mode', 'true')
) as setting(setting_key, setting_value)
where company.slug = 'system-it-demo'
on conflict (company_id, setting_key) do nothing;

insert into public.demo_administrators (
  company_id, employee_id, display_name, email, role_code, status, is_demo
)
select company.id, employee.id, 'Bandhan', 'bandhan@systemit.demo', 'SYSTEM_ADMIN', 'active', true
from public.companies company
join public.employee_profiles employee on employee.company_id = company.id and employee.employee_number = 'SIT-0001'
where company.slug = 'system-it-demo'
on conflict (company_id, email) do update
set display_name = excluded.display_name, employee_id = excluded.employee_id, role_code = excluded.role_code, status = 'active';

insert into public.attendance_device_models (brand, model, integration_type, capabilities, notes)
values
  ('Simulation', 'Hikvision-style Face Recognition', 'simulated_provider', '{"read_events":"supported","employee_sync":"supported","face_sync":"supported","fingerprint_sync":"unsupported","time_sync":"supported","remote_door_control":"disabled"}', 'DEMO MODEL — no physical Hikvision hardware connected'),
  ('Simulation', 'Hikvision-style Fingerprint', 'simulated_provider', '{"read_events":"supported","employee_sync":"supported","face_sync":"unsupported","fingerprint_sync":"supported","time_sync":"supported","remote_door_control":"disabled"}', 'DEMO MODEL — no physical Hikvision hardware connected')
on conflict (brand, model, integration_type) do nothing;

insert into public.attendance_devices (
  company_id, branch_id, model_id, device_code, name, office_location, device_group,
  attendance_zone, serial_number, ip_address, port, connection_method,
  integration_type, firmware_version, status, sync_status, time_sync_status,
  last_communication_at, last_attendance_received_at, last_employee_sync_at,
  time_difference_seconds, employee_count, attendance_event_count, storage_status,
  is_simulated, notes
)
select
  company.id,
  branch.id,
  model.id,
  device.code,
  device.name,
  device.location,
  'DEMO Branch Devices',
  'Main entrance',
  'DEMO-' || device.code,
  device.ip::inet,
  443,
  'Simulated secure gateway',
  'simulated_provider',
  'DEMO-1.0',
  device.status::public.attendance_device_status,
  case when device.status = 'offline' then 'pending' else 'synced' end::public.attendance_sync_status,
  'synchronized',
  case when device.status = 'offline' then '2026-08-11 09:19:00+06'::timestamptz else '2026-08-11 11:38:00+06'::timestamptz end,
  case when device.status = 'offline' then '2026-08-11 09:18:40+06'::timestamptz else '2026-08-11 11:36:00+06'::timestamptz end,
  '2026-08-11 08:30:00+06'::timestamptz,
  0,
  device.employee_count,
  device.event_count,
  case when device.status = 'offline' then 'Unavailable' else '18% used' end,
  true,
  'DEMO / SIMULATED DEVICE — no claim of physical hardware connectivity'
from public.companies company
join (
  values
    ('DHA-FACE-01', 'Dhaka Head Office Face Recognition', 'DHK', 'Hikvision-style Face Recognition', 'Reception entrance', '10.21.1.41', 'online', 55, 68),
    ('DHA-FINGER-01', 'Dhaka Head Office Fingerprint', 'DHK', 'Hikvision-style Fingerprint', 'Staff entrance', '10.21.1.42', 'online', 55, 51),
    ('BSL-FACE-01', 'Barishal Face Recognition', 'BSL', 'Hikvision-style Face Recognition', 'Reception entrance', '10.31.1.20', 'online', 18, 29),
    ('BSL-FINGER-01', 'Barishal Fingerprint', 'BSL', 'Hikvision-style Fingerprint', 'Staff entrance', '10.31.1.21', 'online', 18, 24),
    ('CTG-FACE-01', 'Chattogram Face Recognition', 'CTG', 'Hikvision-style Face Recognition', 'Main entrance', '10.41.1.20', 'offline', 15, 0),
    ('KHL-FACE-01', 'Khulna Face Recognition', 'KHL', 'Hikvision-style Face Recognition', 'Main entrance', '10.51.1.20', 'online', 12, 36),
    ('RAJ-FINGER-01', 'Rajshahi Fingerprint', 'RAJ', 'Hikvision-style Fingerprint', 'Main entrance', '10.61.1.20', 'online', 10, 22)
) as device(code, name, branch_code, model_name, location, ip, status, employee_count, event_count) on true
join public.branches branch on branch.company_id = company.id and branch.code = device.branch_code
join public.attendance_device_models model on model.brand = 'Simulation' and model.model = device.model_name and model.integration_type = 'simulated_provider'
where company.slug = 'system-it-demo'
on conflict (company_id, device_code) do update
set name = excluded.name, branch_id = excluded.branch_id, model_id = excluded.model_id,
    status = excluded.status, is_simulated = true, notes = excluded.notes;

insert into public.employee_attendance_identities (
  company_id, employee_id, machine_user_id, face_registration_status,
  fingerprint_registration_status, last_device_sync_at, sync_status
)
select company.id, employee.id,
  (1000 + right(employee.employee_number, 4)::integer)::text,
  case when right(employee.employee_number, 4)::integer % 3 = 0 then 'not_registered' else 'registered' end,
  case when right(employee.employee_number, 4)::integer % 4 = 0 then 'not_registered' else 'registered' end,
  '2026-08-11 08:30:00+06'::timestamptz,
  case when right(employee.employee_number, 4)::integer > 98 then 'pending' else 'synced' end::public.attendance_sync_status
from public.companies company
join public.employee_profiles employee on employee.company_id = company.id
where company.slug = 'system-it-demo'
on conflict (company_id, employee_id) do nothing;

insert into public.raw_attendance_events (
  company_id, device_id, branch_id, employee_machine_id, employee_id,
  event_timestamp, device_timestamp, server_received_timestamp,
  authentication_method, event_type, verification_result, source,
  processing_status, raw_device_reference, duplicate_key, is_simulated, raw_payload
)
select
  employee.company_id,
  device.id,
  employee.branch_id,
  identity.machine_user_id,
  employee.id,
  (work_day::date + punch.punch_time + ((right(employee.employee_number, 4)::integer % 11) || ' minutes')::interval) at time zone 'Asia/Dhaka',
  (work_day::date + punch.punch_time + ((right(employee.employee_number, 4)::integer % 11) || ' minutes')::interval) at time zone 'Asia/Dhaka',
  ((work_day::date + punch.punch_time + ((right(employee.employee_number, 4)::integer % 11) || ' minutes')::interval) at time zone 'Asia/Dhaka') + interval '4 seconds',
  case when device.device_code like '%FINGER%' then 'fingerprint' else 'face' end,
  punch.event_type,
  'verified',
  'simulated_provider',
  case when device.device_code = 'CTG-FACE-01' and work_day::date = date '2026-08-11' then 'pending' else 'processed' end::public.attendance_processing_status,
  'DEMO-' || device.device_code || '-' || to_char(work_day, 'YYYYMMDD') || '-' || identity.machine_user_id || '-' || punch.event_type,
  'demo|' || device.device_code || '|' || identity.machine_user_id || '|' || to_char(work_day, 'YYYYMMDD') || '|' || punch.event_type,
  true,
  jsonb_build_object('demo', true, 'simulated_device', device.device_code)
from public.employee_profiles employee
join public.companies company on company.id = employee.company_id and company.slug = 'system-it-demo'
join public.employee_attendance_identities identity on identity.employee_id = employee.id
join lateral (
  select attendance_device.* from public.attendance_devices attendance_device
  where attendance_device.branch_id = employee.branch_id and attendance_device.is_simulated
  order by attendance_device.device_code
  limit 1
) device on true
cross join generate_series(date '2026-05-14', date '2026-08-11', interval '1 day') work_day
cross join (values ('check_in', time '08:45'), ('check_out', time '18:05')) as punch(event_type, punch_time)
where extract(isodow from work_day) not in (5, 6)
and not exists (
  select 1 from public.raw_attendance_events existing
  where existing.company_id = employee.company_id
    and existing.duplicate_key = 'demo|' || device.device_code || '|' || identity.machine_user_id || '|' || to_char(work_day, 'YYYYMMDD') || '|' || punch.event_type
);

insert into public.raw_attendance_events (
  company_id, device_id, branch_id, employee_machine_id, event_timestamp,
  device_timestamp, authentication_method, event_type, verification_result,
  source, processing_status, raw_device_reference, duplicate_key, is_simulated, raw_payload
)
select company.id, device.id, device.branch_id, '9072',
  '2026-08-11 09:04:00+06'::timestamptz,
  '2026-08-11 09:04:00+06'::timestamptz,
  'fingerprint', 'check_in', 'verified', 'simulated_provider', 'unmatched',
  'DEMO-UNKNOWN-9072', 'demo|' || device.device_code || '|9072|20260811|check_in', true,
  '{"demo":true,"reason":"unknown_machine_user"}'::jsonb
from public.companies company
join public.attendance_devices device on device.company_id = company.id and device.device_code = 'RAJ-FINGER-01'
where company.slug = 'system-it-demo'
and not exists (select 1 from public.raw_attendance_events existing where existing.company_id = company.id and existing.duplicate_key = 'demo|' || device.device_code || '|9072|20260811|check_in');

with ordered_employees as (
  select employee.*, row_number() over (order by employee.employee_number) as sequence
  from public.employee_profiles employee
  join public.companies company on company.id = employee.company_id
  where company.slug = 'system-it-demo'
)
insert into public.attendance_daily_records (
  company_id, employee_id, attendance_date, shift_id, attendance_branch_id,
  first_punch_at, last_punch_at, working_minutes, late_minutes,
  early_exit_minutes, potential_overtime_minutes, attendance_status,
  data_quality_status, calculation_version
)
select employee.company_id, employee.id, date '2026-08-11', employee.shift_id, employee.branch_id,
  case when sequence <= 82 then '2026-08-11 08:55:00+06'::timestamptz when sequence between 88 and 94 then '2026-08-11 09:12:00+06'::timestamptz end,
  case when sequence <= 82 then '2026-08-11 18:08:00+06'::timestamptz when sequence between 88 and 94 then '2026-08-11 18:02:00+06'::timestamptz end,
  case when sequence <= 82 then 553 when sequence between 88 and 94 then 530 end,
  case when sequence between 88 and 94 then 7 else 0 end,
  0,
  case when sequence % 11 = 0 then 48 else 0 end,
  case when sequence <= 82 then 'present' when sequence <= 87 then 'absent' when sequence <= 94 then 'late' else 'on_leave' end,
  case when sequence = 51 then 'missing_checkout' else 'complete' end,
  'system-it-demo-v1'
from ordered_employees employee
on conflict (company_id, employee_id, attendance_date) do update
set attendance_status = excluded.attendance_status, first_punch_at = excluded.first_punch_at,
    last_punch_at = excluded.last_punch_at, late_minutes = excluded.late_minutes,
    data_quality_status = excluded.data_quality_status, calculation_version = excluded.calculation_version;

insert into public.demo_module_records (
  company_id, module, record_type, reference_code, employee_id, branch_id,
  status, effective_date, amount, metadata
)
select company.id, record.module, record.record_type, record.reference_code,
  employee.id, employee.branch_id, record.status, record.effective_date,
  record.amount, record.metadata::jsonb
from public.companies company
join (
  values
    ('leave', 'annual_leave', 'LEV-0001', 'SIT-0012', 'approved', date '2026-08-11', null::numeric, '{"days":3}'),
    ('leave', 'sick_leave', 'LEV-0002', 'SIT-0037', 'pending', date '2026-08-12', null, '{"days":1}'),
    ('overtime', 'weekday_overtime', 'OT-0001', 'SIT-0025', 'pending', date '2026-08-11', 2400, '{"minutes":48}'),
    ('payroll', 'payslip', 'PAY-0001', 'SIT-0001', 'generated', date '2026-07-31', 148000, '{"currency":"BDT"}'),
    ('loans', 'salary_advance', 'LOAN-0001', 'SIT-0047', 'active', date '2026-08-01', 75000, '{"installments":6}'),
    ('expenses', 'branch_travel', 'EXP-0001', 'SIT-0064', 'pending', date '2026-08-10', 8500, '{"currency":"BDT"}'),
    ('performance', 'mid_year_review', 'PRF-0001', 'SIT-0037', 'in_review', date '2026-07-01', null, '{"cycle":"2026 H1"}'),
    ('training', 'security_awareness', 'TRN-0001', 'SIT-0012', 'completed', date '2026-08-05', null, '{"score":92}'),
    ('assets', 'laptop_assignment', 'AST-0001', 'SIT-0025', 'assigned', date '2026-01-15', null, '{"asset_tag":"DEMO-LT-0025"}'),
    ('recruitment', 'open_vacancy', 'JOB-0001', null, 'open', date '2026-08-01', null, '{"title":"Support Engineer","applicants":18}'),
    ('lifecycle', 'probation', 'LIFE-0001', 'SIT-0093', 'due', date '2026-08-15', null, '{}'),
    ('lifecycle', 'confirmation', 'LIFE-0002', 'SIT-0088', 'approved', date '2026-08-01', null, '{}'),
    ('lifecycle', 'promotion', 'LIFE-0003', 'SIT-0037', 'approved', date '2026-07-01', null, '{}'),
    ('lifecycle', 'transfer', 'LIFE-0004', 'SIT-0025', 'approved', date '2026-08-15', null, '{"to_branch":"Barishal Branch"}'),
    ('lifecycle', 'resignation', 'LIFE-0005', 'SIT-0099', 'in_progress', date '2026-08-31', null, '{}'),
    ('lifecycle', 'offboarding', 'LIFE-0006', 'SIT-0100', 'pending', date '2026-08-31', null, '{}'),
    ('hr_requests', 'salary_certificate', 'HRQ-0001', 'SIT-0064', 'pending', date '2026-08-11', null, '{}'),
    ('approvals', 'attendance_correction', 'APR-0001', 'SIT-0051', 'pending', date '2026-08-10', null, '{}'),
    ('notifications', 'document_expiry', 'NOT-0001', 'SIT-0037', 'unread', date '2026-08-20', null, '{}')
) as record(module, record_type, reference_code, employee_number, status, effective_date, amount, metadata) on true
left join public.employee_profiles employee on employee.company_id = company.id and employee.employee_number = record.employee_number
where company.slug = 'system-it-demo'
on conflict (company_id, reference_code) do nothing;

insert into public.audit_logs (company_id, action, module, record_id, new_value, created_at)
select company.id, audit.action, audit.module, audit.record_id, audit.new_value::jsonb, audit.created_at
from public.companies company
cross join (
  values
    ('demo.seed.completed', 'System', 'DEMO-SEED-2026', '{"actor":"Bandhan","role":"SYSTEM_ADMIN","employees":100,"branches":5,"devices":7}', '2026-08-11 08:30:00+06'::timestamptz),
    ('attendance.device.offline', 'Attendance', 'CTG-FACE-01', '{"actor":"Bandhan","result":"Device offline alert created"}', '2026-08-11 09:20:00+06'::timestamptz),
    ('attendance.device.recovered', 'Attendance', 'CTG-FACE-01', '{"actor":"Bandhan","result":"Pending events processed"}', '2026-08-11 10:06:00+06'::timestamptz)
) as audit(action, module, record_id, new_value, created_at)
where company.slug = 'system-it-demo'
and not exists (select 1 from public.audit_logs existing where existing.company_id = company.id and existing.record_id = audit.record_id and existing.action = audit.action);

commit;
