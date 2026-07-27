begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'employee-documents',
  'employee-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy employee_document_files_select_scoped
on storage.objects for select to authenticated
using (
  bucket_id = 'employee-documents'
  and exists (
    select 1
    from public.employee_documents document
    where document.storage_path = name
      and document.deleted_at is null
      and public.current_user_has_permission('documents.read')
      and private.can_access_employee(document.employee_id)
  )
);

create policy employee_document_files_insert_authorized
on storage.objects for insert to authenticated
with check (
  bucket_id = 'employee-documents'
  and (storage.foldername(name))[1] = private.current_company_id()::text
  and public.current_user_has_permission('documents.write')
  and private.can_access_employee(((storage.foldername(name))[2])::uuid)
);

create policy employee_document_files_update_authorized
on storage.objects for update to authenticated
using (
  bucket_id = 'employee-documents'
  and public.current_user_has_permission('documents.write')
  and exists (
    select 1
    from public.employee_documents document
    where document.storage_path = name
      and document.deleted_at is null
      and private.can_access_employee(document.employee_id)
  )
)
with check (
  bucket_id = 'employee-documents'
  and (storage.foldername(name))[1] = private.current_company_id()::text
);

create policy employee_document_files_delete_authorized
on storage.objects for delete to authenticated
using (
  bucket_id = 'employee-documents'
  and public.current_user_has_permission('documents.write')
  and exists (
    select 1
    from public.employee_documents document
    where document.storage_path = name
      and private.can_access_employee(document.employee_id)
  )
);

commit;
