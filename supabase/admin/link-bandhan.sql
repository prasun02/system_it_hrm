-- Run only from the Supabase SQL editor or another trusted service-role session.
-- First create bandhan@systemit.demo in Supabase Authentication with a temporary
-- password that is delivered out of band and changed on first sign-in.
-- Replace null below with that Auth user's UUID. No password belongs in source.

do $$
declare
  bandhan_auth_user_id uuid := null;
begin
  if bandhan_auth_user_id is null then
    raise exception 'Set bandhan_auth_user_id to the Supabase Auth user UUID';
  end if;
  perform private.link_system_it_demo_admin(bandhan_auth_user_id);
end;
$$;
