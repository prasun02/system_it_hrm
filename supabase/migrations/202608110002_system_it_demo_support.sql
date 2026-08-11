begin;

create table public.demo_administrators (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null references public.employee_profiles(id),
  auth_user_id uuid unique references auth.users(id),
  display_name text not null,
  email citext not null,
  role_code text not null,
  status text not null default 'active',
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, email),
  check (role_code = 'SYSTEM_ADMIN'),
  check (status in ('active', 'disabled'))
);

create table public.demo_module_records (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  module text not null,
  record_type text not null,
  reference_code text not null,
  employee_id uuid references public.employee_profiles(id),
  branch_id uuid references public.branches(id),
  status text not null,
  effective_date date,
  amount numeric(14,2),
  metadata jsonb not null default '{}'::jsonb,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, reference_code)
);

create table public.demo_scenario_runs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  actor_user_id uuid references auth.users(id),
  actor_name text not null,
  role_code text not null,
  action text not null,
  result text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  check (role_code = 'SYSTEM_ADMIN')
);

create index demo_module_company_module_idx on public.demo_module_records (company_id, module, status);
create index demo_scenario_company_created_idx on public.demo_scenario_runs (company_id, created_at desc);

create trigger demo_administrators_set_updated_at before update on public.demo_administrators for each row execute function private.set_updated_at();
create trigger demo_module_records_set_updated_at before update on public.demo_module_records for each row execute function private.set_updated_at();

create or replace function private.link_system_it_demo_admin(admin_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_company_id uuid;
  target_employee_id uuid;
  target_role_id uuid;
begin
  select company.id into target_company_id from public.companies company where company.slug = 'system-it-demo';
  select employee.id into target_employee_id from public.employee_profiles employee where employee.company_id = target_company_id and employee.employee_number = 'SIT-0001';
  select role.id into target_role_id from public.roles role where role.company_id = target_company_id and role.key = 'SYSTEM_ADMIN';
  if target_company_id is null or target_employee_id is null or target_role_id is null then
    raise exception 'Apply migrations and supabase/seed.sql before linking Bandhan';
  end if;

  update public.employee_profiles set auth_user_id = admin_user_id, updated_at = now() where id = target_employee_id;
  update public.demo_administrators set auth_user_id = admin_user_id, updated_at = now() where company_id = target_company_id and employee_id = target_employee_id;
  insert into public.user_roles (user_id, role_id, company_id, granted_by)
  values (admin_user_id, target_role_id, target_company_id, admin_user_id)
  on conflict (user_id, role_id, company_id) do update set revoked_at = null, granted_at = now();
  insert into public.audit_logs (company_id, actor_user_id, action, module, record_id, new_value)
  values (target_company_id, admin_user_id, 'demo.admin.linked', 'Access control', 'SIT-0001', jsonb_build_object('name', 'Bandhan', 'role', 'SYSTEM_ADMIN'));
end;
$$;

revoke all on function private.link_system_it_demo_admin(uuid) from public, anon, authenticated;
grant execute on function private.link_system_it_demo_admin(uuid) to service_role;

insert into public.permissions (key, module, description)
values ('DEMO_CONTROL', 'demo', 'Run protected demonstration scenarios when DEMO_MODE is enabled')
on conflict (key) do nothing;

alter table public.demo_administrators enable row level security;
alter table public.demo_module_records enable row level security;
alter table public.demo_scenario_runs enable row level security;

create policy demo_administrators_read on public.demo_administrators for select to authenticated
using (private.same_company(company_id) and public.current_user_has_permission('roles.manage'));
create policy demo_administrators_manage on public.demo_administrators for all to authenticated
using (private.same_company(company_id) and public.current_user_has_permission('roles.manage'))
with check (private.same_company(company_id) and public.current_user_has_permission('roles.manage'));
create policy demo_module_records_read on public.demo_module_records for select to authenticated
using (private.same_company(company_id) and public.current_user_has_permission('reports.read'));
create policy demo_module_records_manage on public.demo_module_records for all to authenticated
using (private.same_company(company_id) and public.current_user_has_permission('DEMO_CONTROL'))
with check (private.same_company(company_id) and public.current_user_has_permission('DEMO_CONTROL') and is_demo);
create policy demo_scenario_runs_read on public.demo_scenario_runs for select to authenticated
using (private.same_company(company_id) and (public.current_user_has_permission('DEMO_CONTROL') or public.current_user_has_permission('audit.read')));
create policy demo_scenario_runs_insert on public.demo_scenario_runs for insert to authenticated
with check (private.same_company(company_id) and public.current_user_has_permission('DEMO_CONTROL') and actor_user_id = auth.uid());

grant select, insert, update on public.demo_administrators to authenticated;
grant select, insert, update, delete on public.demo_module_records to authenticated;
grant select, insert on public.demo_scenario_runs to authenticated;

commit;
