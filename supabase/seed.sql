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
  'PeopleAxis Demo Company Ltd.',
  'peopleaxis-demo',
  'Demo Business District, Dhaka, Bangladesh',
  'hr@peopleaxis.demo',
  '+880 2-XXXX-XXXX',
  'DEMO-C-2026-001',
  'BDT',
  'Asia/Dhaka'
)
on conflict (slug) do nothing;

insert into public.branches (company_id, name, code, address)
select id, 'Dhaka HQ', 'DHK', 'Demo Business District, Dhaka'
from public.companies where slug = 'peopleaxis-demo'
on conflict (company_id, code) do nothing;

insert into public.branches (company_id, name, code, address)
select id, 'Chattogram Office', 'CTG', 'Demo Commercial Area, Chattogram'
from public.companies where slug = 'peopleaxis-demo'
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
    ('Human Resources', 'HR', 'CC-500')
) as department(name, code, cost_center)
where company.slug = 'peopleaxis-demo'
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
    ('Manager', 'MGR', 100)
) as designation(name, code, rank_order)
where company.slug = 'peopleaxis-demo'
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
where company.slug = 'peopleaxis-demo'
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
    ('Night Support', 'NGT', '21:00'::time, '06:00'::time, 60, 15, true)
) as shift(name, code, start_time, end_time, break_minutes, grace_minutes, is_night_shift)
where company.slug = 'peopleaxis-demo'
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
  ('VIEW_DEVICE_CREDENTIALS', 'attendance', 'Access protected credential references')
on conflict (key) do nothing;

insert into public.roles (company_id, key, name, description, is_system)
select company.id, role.key, role.name, role.description, true
from public.companies company
cross join (
  values
    ('super_admin', 'Super Admin', 'Full organization and system administration'),
    ('management', 'Management', 'Company-wide decision support and reporting'),
    ('hr_admin', 'HR Admin', 'Employee records, lifecycle and HR operations'),
    ('payroll_officer', 'Accounts & Payroll Officer', 'Payroll and protected payment operations'),
    ('department_head', 'Department Head', 'Assigned team and departmental workflows'),
    ('employee', 'Employee', 'Self-service access to owned records'),
    ('attendance_operator', 'Attendance Operator', 'Attendance desk operations')
) as role(key, name, description)
where company.slug = 'peopleaxis-demo'
on conflict (company_id, key) do nothing;

insert into public.role_permissions (role_id, permission_id)
select role.id, permission.id
from public.roles role
join public.companies company on company.id = role.company_id
cross join public.permissions permission
where company.slug = 'peopleaxis-demo'
  and role.key = 'super_admin'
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
where company.slug = 'peopleaxis-demo'
  and role.key <> 'super_admin'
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
  'PX-' || lpad(sequence::text, 4, '0'),
  'Demo Employee ' || lpad(sequence::text, 3, '0'),
  'Employee ' || lpad(sequence::text, 3, '0'),
  ('employee' || lpad(sequence::text, 3, '0') || '@peopleaxis.demo')::citext,
  '+880 17XX-XXX-' || lpad((1000 + sequence)::text, 4, '0'),
  (
    select id from public.branches
    where company_id = company.id
    order by code
    offset ((sequence - 1) % 2)
    limit 1
  ),
  (
    select id from public.departments
    where company_id = company.id
    order by code
    offset ((sequence - 1) % 5)
    limit 1
  ),
  (
    select id from public.designations
    where company_id = company.id
    order by rank_order
    offset ((sequence - 1) % 10)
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
    offset ((sequence - 1) % 3)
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
where company.slug = 'peopleaxis-demo'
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
  select id from public.companies where slug = 'peopleaxis-demo'
)
and employee.employee_number not in ('PX-0001', 'PX-0002', 'PX-0003', 'PX-0004', 'PX-0005')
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
where company.slug = 'peopleaxis-demo'
on conflict (employee_id, item_key) do nothing;

insert into public.application_settings (company_id, setting_key, setting_value)
select company.id, setting.setting_key, setting.setting_value::jsonb
from public.companies company
cross join (
  values
    ('attendance.lock_after_payroll', 'true'),
    ('documents.expiry_alert_days', '30'),
    ('probation.alert_days', '14'),
    ('privacy.mask_sensitive_fields', 'true')
) as setting(setting_key, setting_value)
where company.slug = 'peopleaxis-demo'
on conflict (company_id, setting_key) do nothing;

commit;
