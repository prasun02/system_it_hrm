begin;

create extension if not exists pgcrypto;
create extension if not exists citext;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create type public.employment_status as enum (
  'active',
  'probation',
  'on_leave',
  'suspended',
  'resigned',
  'terminated'
);

create type public.employment_type as enum (
  'permanent',
  'contract',
  'intern',
  'temporary'
);

create type public.document_verification_status as enum (
  'pending',
  'verified',
  'rejected',
  'expired'
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  logo_path text,
  address text,
  email text,
  phone text,
  website text,
  registration_number text,
  currency char(3) not null default 'BDT',
  timezone text not null default 'Asia/Dhaka',
  working_days smallint[] not null default array[0,1,2,3,4],
  weekly_holidays smallint[] not null default array[5],
  office_open_time time not null default '09:00',
  office_close_time time not null default '18:00',
  late_grace_minutes integer not null default 10 check (late_grace_minutes between 0 and 120),
  probation_months integer not null default 6 check (probation_months between 1 and 24),
  notice_period_days integer not null default 30 check (notice_period_days between 0 and 365),
  employee_number_format text not null default 'SIT-{0000}',
  document_number_format text not null default 'DOC-{YYYY}-{0000}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  name text not null,
  code text not null,
  address text,
  timezone text not null default 'Asia/Dhaka',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, code)
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  branch_id uuid references public.branches(id),
  parent_department_id uuid references public.departments(id),
  name text not null,
  code text not null,
  cost_center text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, code)
);

create table public.designations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  name text not null,
  code text not null,
  rank_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, code)
);

create table public.job_grades (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  name text not null,
  code text not null,
  level integer not null check (level > 0),
  minimum_salary numeric(14,2),
  maximum_salary numeric(14,2),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, code),
  check (
    minimum_salary is null
    or maximum_salary is null
    or maximum_salary >= minimum_salary
  )
);

create table public.shifts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  name text not null,
  code text not null,
  start_time time not null,
  end_time time not null,
  break_minutes integer not null default 60 check (break_minutes between 0 and 480),
  grace_minutes integer not null default 10 check (grace_minutes between 0 and 120),
  is_night_shift boolean not null default false,
  is_flexible boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, code)
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id),
  key text not null,
  name text not null,
  description text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique nulls not distinct (company_id, key)
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  module text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

create table public.employee_profiles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  auth_user_id uuid unique references auth.users(id),
  employee_number text not null,
  full_name text not null check (char_length(full_name) between 2 and 160),
  preferred_name text,
  work_email citext not null,
  work_phone text,
  profile_photo_path text,
  branch_id uuid not null references public.branches(id),
  department_id uuid not null references public.departments(id),
  designation_id uuid not null references public.designations(id),
  job_grade_id uuid references public.job_grades(id),
  reporting_manager_id uuid references public.employee_profiles(id),
  shift_id uuid references public.shifts(id),
  employment_type public.employment_type not null,
  employment_status public.employment_status not null default 'probation',
  joining_date date not null,
  confirmation_date date,
  probation_end_date date,
  contract_start_date date,
  contract_end_date date,
  notice_period_days integer check (notice_period_days between 0 and 365),
  resignation_date date,
  last_working_date date,
  termination_date date,
  termination_reason text,
  rehire_eligible boolean,
  profile_completion smallint not null default 0 check (profile_completion between 0 and 100),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, employee_number),
  unique (company_id, work_email),
  check (
    contract_end_date is null
    or contract_start_date is null
    or contract_end_date >= contract_start_date
  )
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  company_id uuid not null references public.companies(id),
  department_id uuid references public.departments(id),
  granted_by uuid references auth.users(id),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (user_id, role_id, company_id)
);

create table public.employee_contacts (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null unique references public.employee_profiles(id),
  personal_email citext,
  personal_phone text,
  date_of_birth date,
  gender text,
  blood_group text,
  marital_status text,
  nationality text,
  religion text,
  national_id_or_passport text,
  current_address text,
  permanent_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.employee_emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employee_profiles(id),
  name text not null,
  relationship text not null,
  phone text not null,
  address text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.employee_education (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employee_profiles(id),
  degree text not null,
  institution text not null,
  subject text,
  passing_year integer check (passing_year between 1950 and 2200),
  result text,
  certificate_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.employee_experience (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employee_profiles(id),
  company_name text not null,
  designation text not null,
  start_date date not null,
  end_date date,
  responsibilities text,
  last_salary numeric(14,2),
  reason_for_leaving text,
  certificate_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (end_date is null or end_date >= start_date)
);

create table public.employee_bank_accounts (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employee_profiles(id),
  bank_name text,
  branch_name text,
  account_name text,
  account_number_encrypted text,
  routing_number text,
  mobile_banking_number_encrypted text,
  payment_method text not null default 'bank_transfer',
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.employee_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null references public.employee_profiles(id),
  document_type text not null,
  document_number text,
  issue_date date,
  expiry_date date,
  storage_path text not null unique,
  original_filename text not null,
  content_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  verification_status public.document_verification_status not null default 'pending',
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  remarks text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (expiry_date is null or issue_date is null or expiry_date >= issue_date),
  check (
    (verification_status = 'verified' and verified_by is not null and verified_at is not null)
    or verification_status <> 'verified'
  )
);

create table public.employee_employment_history (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employee_profiles(id),
  change_type text not null,
  effective_date date not null,
  previous_value jsonb,
  new_value jsonb not null,
  reason text,
  approved_by uuid references auth.users(id),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.onboarding_checklists (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employee_profiles(id),
  item_key text not null,
  label text not null,
  is_required boolean not null default true,
  completed_at timestamptz,
  completed_by uuid references auth.users(id),
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, item_key)
);

create table public.application_settings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  setting_key text not null,
  setting_value jsonb not null,
  is_sensitive boolean not null default false,
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, setting_key)
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  company_id uuid not null references public.companies(id),
  actor_user_id uuid references auth.users(id),
  action text not null,
  module text not null,
  record_id text,
  previous_value jsonb,
  new_value jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index branches_company_active_idx on public.branches (company_id, is_active) where deleted_at is null;
create index departments_company_active_idx on public.departments (company_id, is_active) where deleted_at is null;
create index departments_branch_idx on public.departments (branch_id) where deleted_at is null;
create index designations_company_active_idx on public.designations (company_id, is_active) where deleted_at is null;
create index employees_company_status_idx on public.employee_profiles (company_id, employment_status) where deleted_at is null;
create index employees_department_idx on public.employee_profiles (department_id, employment_status) where deleted_at is null;
create index employees_manager_idx on public.employee_profiles (reporting_manager_id) where deleted_at is null;
create index employees_contract_end_idx on public.employee_profiles (contract_end_date) where contract_end_date is not null and deleted_at is null;
create index employee_documents_employee_idx on public.employee_documents (employee_id) where deleted_at is null;
create index employee_documents_expiry_idx on public.employee_documents (expiry_date) where expiry_date is not null and deleted_at is null;
create index employment_history_employee_effective_idx on public.employee_employment_history (employee_id, effective_date desc);
create index audit_company_created_idx on public.audit_logs (company_id, created_at desc);
create index audit_actor_created_idx on public.audit_logs (actor_user_id, created_at desc);
create index user_roles_user_active_idx on public.user_roles (user_id, company_id) where revoked_at is null;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger companies_set_updated_at before update on public.companies
for each row execute function private.set_updated_at();
create trigger branches_set_updated_at before update on public.branches
for each row execute function private.set_updated_at();
create trigger departments_set_updated_at before update on public.departments
for each row execute function private.set_updated_at();
create trigger designations_set_updated_at before update on public.designations
for each row execute function private.set_updated_at();
create trigger shifts_set_updated_at before update on public.shifts
for each row execute function private.set_updated_at();
create trigger employee_profiles_set_updated_at before update on public.employee_profiles
for each row execute function private.set_updated_at();
create trigger employee_contacts_set_updated_at before update on public.employee_contacts
for each row execute function private.set_updated_at();
create trigger employee_documents_set_updated_at before update on public.employee_documents
for each row execute function private.set_updated_at();
create trigger onboarding_set_updated_at before update on public.onboarding_checklists
for each row execute function private.set_updated_at();
create trigger application_settings_set_updated_at before update on public.application_settings
for each row execute function private.set_updated_at();

commit;
