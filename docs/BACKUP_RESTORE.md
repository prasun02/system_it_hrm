# Backup and restore guide

## Backup strategy

- Enable Supabase daily database backups and point-in-time recovery for production where available.
- Schedule a weekly logical `pg_dump` to encrypted, access-controlled storage.
- Version application migrations and verify the latest backup after every schema release.
- Maintain a separate inventory/export process for the private employee document bucket.
- Keep backup access limited to named administrators and audit every retrieval.

Never place database dumps or exported employee files in this repository.

## Restore drill

1. Declare an incident owner and freeze writes if integrity is uncertain.
2. Identify the correct recovery point from audit history.
3. Restore into an isolated project first.
4. Run migration consistency and row-count checks.
5. Test Auth links, RLS isolation, document metadata, and signed file access.
6. Obtain management approval before replacing production.
7. Rotate secrets and record the restore in the incident log.

Run a restore drill at least quarterly. A backup is not considered valid until a restoration has succeeded.
