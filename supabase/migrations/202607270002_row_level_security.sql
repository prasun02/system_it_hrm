begin;

create or replace function private.current_company_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select ur.company_id
      from public.user_roles ur
      where ur.user_id = auth.uid()
        and ur.revoked_at is null
      order by ur.granted_at
      limit 1
    ),
    (
      select ep.company_id
      from public.employee_profiles ep
      where ep.auth_user_id = auth.uid()
        and ep.deleted_at is null
      limit 1
    )
  );
$$;

create or replace function private.current_employee_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select ep.id
  from public.employee_profiles ep
  where ep.auth_user_id = auth.uid()
    and ep.deleted_at is null
  limit 1;
$$;

create or replace function public.current_user_has_permission(requested_permission text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.permissions p on p.id = rp.permission_id
    where ur.user_id = auth.uid()
      and ur.revoked_at is null
      and p.key = requested_permission
  );
$$;

create or replace function private.same_company(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select target_company_id = private.current_company_id();
$$;

create or replace function private.can_access_employee(target_employee_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.employee_profiles target
    left join public.employee_profiles viewer
      on viewer.auth_user_id = auth.uid()
      and viewer.deleted_at is null
    where target.id = target_employee_id
      and target.deleted_at is null
      and target.company_id = private.current_company_id()
      and (
        public.current_user_has_permission('employees.read')
        or (
          target.auth_user_id = auth.uid()
          and public.current_user_has_permission('employees.read_self')
        )
        or (
          target.department_id = viewer.department_id
          and public.current_user_has_permission('employees.read_team')
        )
      )
  );
$$;

grant execute on function public.current_user_has_permission(text) to authenticated;
grant execute on function private.current_company_id() to authenticated;
grant execute on function private.current_employee_id() to authenticated;
grant execute on function private.same_company(uuid) to authenticated;
grant execute on function private.can_access_employee(uuid) to authenticated;

alter table public.companies enable row level security;
alter table public.branches enable row level security;
alter table public.departments enable row level security;
alter table public.designations enable row level security;
alter table public.job_grades enable row level security;
alter table public.shifts enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.employee_profiles enable row level security;
alter table public.employee_contacts enable row level security;
alter table public.employee_emergency_contacts enable row level security;
alter table public.employee_education enable row level security;
alter table public.employee_experience enable row level security;
alter table public.employee_bank_accounts enable row level security;
alter table public.employee_documents enable row level security;
alter table public.employee_employment_history enable row level security;
alter table public.onboarding_checklists enable row level security;
alter table public.application_settings enable row level security;
alter table public.audit_logs enable row level security;

create policy companies_select_same_company
on public.companies for select to authenticated
using (private.same_company(id) and deleted_at is null);

create policy companies_update_authorized
on public.companies for update to authenticated
using (
  private.same_company(id)
  and deleted_at is null
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(id)
  and public.current_user_has_permission('company.manage')
);

create policy branches_select_same_company
on public.branches for select to authenticated
using (private.same_company(company_id) and deleted_at is null);
create policy branches_insert_authorized
on public.branches for insert to authenticated
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);
create policy branches_update_authorized
on public.branches for update to authenticated
using (
  private.same_company(company_id)
  and deleted_at is null
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);

create policy departments_select_same_company
on public.departments for select to authenticated
using (private.same_company(company_id) and deleted_at is null);
create policy departments_insert_authorized
on public.departments for insert to authenticated
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);
create policy departments_update_authorized
on public.departments for update to authenticated
using (
  private.same_company(company_id)
  and deleted_at is null
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);

create policy designations_select_same_company
on public.designations for select to authenticated
using (private.same_company(company_id) and deleted_at is null);
create policy designations_write_authorized
on public.designations for all to authenticated
using (
  private.same_company(company_id)
  and deleted_at is null
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);

create policy job_grades_select_same_company
on public.job_grades for select to authenticated
using (private.same_company(company_id) and deleted_at is null);
create policy job_grades_write_authorized
on public.job_grades for all to authenticated
using (
  private.same_company(company_id)
  and deleted_at is null
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);

create policy shifts_select_same_company
on public.shifts for select to authenticated
using (private.same_company(company_id) and deleted_at is null);
create policy shifts_write_authorized
on public.shifts for all to authenticated
using (
  private.same_company(company_id)
  and deleted_at is null
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);

create policy permissions_select_authenticated
on public.permissions for select to authenticated
using (true);

create policy roles_select_same_company
on public.roles for select to authenticated
using (company_id is null or private.same_company(company_id));
create policy roles_write_authorized
on public.roles for all to authenticated
using (
  private.same_company(company_id)
  and public.current_user_has_permission('roles.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('roles.manage')
);

create policy role_permissions_select_same_company
on public.role_permissions for select to authenticated
using (
  exists (
    select 1
    from public.roles r
    where r.id = role_id
      and (r.company_id is null or private.same_company(r.company_id))
  )
);
create policy role_permissions_write_authorized
on public.role_permissions for all to authenticated
using (
  public.current_user_has_permission('roles.manage')
  and exists (
    select 1 from public.roles r
    where r.id = role_id and private.same_company(r.company_id)
  )
)
with check (
  public.current_user_has_permission('roles.manage')
  and exists (
    select 1 from public.roles r
    where r.id = role_id and private.same_company(r.company_id)
  )
);

create policy user_roles_select_authorized
on public.user_roles for select to authenticated
using (
  private.same_company(company_id)
  and (
    user_id = auth.uid()
    or public.current_user_has_permission('roles.manage')
  )
);
create policy user_roles_insert_authorized
on public.user_roles for insert to authenticated
with check (
  private.same_company(company_id)
  and user_id <> auth.uid()
  and public.current_user_has_permission('roles.manage')
);
create policy user_roles_update_authorized
on public.user_roles for update to authenticated
using (
  private.same_company(company_id)
  and user_id <> auth.uid()
  and public.current_user_has_permission('roles.manage')
)
with check (
  private.same_company(company_id)
  and user_id <> auth.uid()
  and public.current_user_has_permission('roles.manage')
);

create policy employee_profiles_select_scoped
on public.employee_profiles for select to authenticated
using (private.can_access_employee(id));
create policy employee_profiles_insert_authorized
on public.employee_profiles for insert to authenticated
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('employees.write')
);
create policy employee_profiles_update_authorized
on public.employee_profiles for update to authenticated
using (
  private.can_access_employee(id)
  and (
    public.current_user_has_permission('employees.write')
    or auth_user_id = auth.uid()
  )
)
with check (
  private.same_company(company_id)
  and (
    public.current_user_has_permission('employees.write')
    or auth_user_id = auth.uid()
  )
);

create policy employee_contacts_select_sensitive
on public.employee_contacts for select to authenticated
using (
  deleted_at is null
  and (
    employee_id = private.current_employee_id()
    or (
      public.current_user_has_permission('employees.read_sensitive')
      and private.can_access_employee(employee_id)
    )
  )
);
create policy employee_contacts_write_authorized
on public.employee_contacts for all to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
)
with check (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
);

create policy emergency_contacts_select_sensitive
on public.employee_emergency_contacts for select to authenticated
using (
  deleted_at is null
  and (
    employee_id = private.current_employee_id()
    or (
      public.current_user_has_permission('employees.read_sensitive')
      and private.can_access_employee(employee_id)
    )
  )
);
create policy emergency_contacts_write_authorized
on public.employee_emergency_contacts for all to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
)
with check (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
);

create policy education_select_scoped
on public.employee_education for select to authenticated
using (deleted_at is null and private.can_access_employee(employee_id));
create policy education_write_authorized
on public.employee_education for all to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
)
with check (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
);

create policy experience_select_scoped
on public.employee_experience for select to authenticated
using (deleted_at is null and private.can_access_employee(employee_id));
create policy experience_write_authorized
on public.employee_experience for all to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
)
with check (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
);

create policy bank_accounts_select_payroll_only
on public.employee_bank_accounts for select to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('bank.read')
  and private.can_access_employee(employee_id)
);
create policy bank_accounts_write_payroll_only
on public.employee_bank_accounts for all to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('bank.read')
  and private.can_access_employee(employee_id)
)
with check (
  public.current_user_has_permission('bank.read')
  and private.can_access_employee(employee_id)
);

create policy documents_select_scoped
on public.employee_documents for select to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('documents.read')
  and private.can_access_employee(employee_id)
);
create policy documents_insert_authorized
on public.employee_documents for insert to authenticated
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('documents.write')
  and private.can_access_employee(employee_id)
);
create policy documents_update_authorized
on public.employee_documents for update to authenticated
using (
  deleted_at is null
  and public.current_user_has_permission('documents.write')
  and private.can_access_employee(employee_id)
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('documents.write')
  and private.can_access_employee(employee_id)
);

create policy employment_history_select_scoped
on public.employee_employment_history for select to authenticated
using (private.can_access_employee(employee_id));
create policy employment_history_insert_authorized
on public.employee_employment_history for insert to authenticated
with check (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
);

create policy onboarding_select_scoped
on public.onboarding_checklists for select to authenticated
using (private.can_access_employee(employee_id));
create policy onboarding_write_authorized
on public.onboarding_checklists for all to authenticated
using (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
)
with check (
  public.current_user_has_permission('employees.write')
  and private.can_access_employee(employee_id)
);

create policy settings_select_same_company
on public.application_settings for select to authenticated
using (
  private.same_company(company_id)
  and (
    not is_sensitive
    or public.current_user_has_permission('company.manage')
  )
);
create policy settings_write_authorized
on public.application_settings for all to authenticated
using (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
)
with check (
  private.same_company(company_id)
  and public.current_user_has_permission('company.manage')
);

create policy audit_logs_select_authorized
on public.audit_logs for select to authenticated
using (
  private.same_company(company_id)
  and public.current_user_has_permission('audit.read')
);

create or replace function private.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_company_id uuid;
  target_record_id text;
  old_value jsonb;
  new_value jsonb;
begin
  if tg_op = 'DELETE' then
    old_value := to_jsonb(old);
    target_company_id := (old_value ->> 'company_id')::uuid;
    target_record_id := old_value ->> 'id';
  elsif tg_op = 'INSERT' then
    new_value := to_jsonb(new);
    target_company_id := (new_value ->> 'company_id')::uuid;
    target_record_id := new_value ->> 'id';
  else
    old_value := to_jsonb(old);
    new_value := to_jsonb(new);
    target_company_id := (new_value ->> 'company_id')::uuid;
    target_record_id := new_value ->> 'id';
  end if;

  insert into public.audit_logs (
    company_id,
    actor_user_id,
    action,
    module,
    record_id,
    previous_value,
    new_value
  )
  values (
    target_company_id,
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    target_record_id,
    old_value,
    new_value
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger employee_profiles_audit
after insert or update or delete on public.employee_profiles
for each row execute function private.write_audit_log();
create trigger employee_documents_audit
after insert or update or delete on public.employee_documents
for each row execute function private.write_audit_log();
create trigger application_settings_audit
after insert or update or delete on public.application_settings
for each row execute function private.write_audit_log();

revoke all on public.audit_logs from anon, authenticated;
grant select on public.audit_logs to authenticated;
grant select, insert, update on public.companies to authenticated;
grant select, insert, update on public.branches to authenticated;
grant select, insert, update on public.departments to authenticated;
grant select, insert, update on public.designations to authenticated;
grant select, insert, update on public.job_grades to authenticated;
grant select, insert, update on public.shifts to authenticated;
grant select, insert, update on public.roles to authenticated;
grant select on public.permissions to authenticated;
grant select, insert, update, delete on public.role_permissions to authenticated;
grant select, insert, update on public.user_roles to authenticated;
grant select, insert, update on public.employee_profiles to authenticated;
grant select, insert, update on public.employee_contacts to authenticated;
grant select, insert, update on public.employee_emergency_contacts to authenticated;
grant select, insert, update on public.employee_education to authenticated;
grant select, insert, update on public.employee_experience to authenticated;
grant select, insert, update on public.employee_bank_accounts to authenticated;
grant select, insert, update on public.employee_documents to authenticated;
grant select, insert on public.employee_employment_history to authenticated;
grant select, insert, update on public.onboarding_checklists to authenticated;
grant select, insert, update on public.application_settings to authenticated;

commit;
