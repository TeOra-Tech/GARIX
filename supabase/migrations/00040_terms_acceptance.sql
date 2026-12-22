-- ============================================================
-- GARIX — Terms acceptance with versions (22 Dec 2026)
--
-- Sign-up already asks people to accept the terms and privacy policy (terms_accepted_at), but:
-- some accounts have no acceptance recorded, nobody is asked again when the terms change, and
-- the accepted version isn't stored. Now:
--   * system_settings 'legal.terms_version' holds the current version (public read).
--   * user_profiles.terms_version records which version was accepted. It is set by the
--     database whenever terms_accepted_at changes, never directly by the client.
--   * needs_terms_acceptance() tells the website and app to show the "accept to continue"
--     screen; accept_terms() records acceptance of the current version.
-- Changing the setting's version makes everyone accept again on their next visit.
-- ============================================================

alter table user_profiles add column if not exists terms_version text;

insert into system_settings (key, value, description)
values ('legal.terms_version', '{"version": "2026-07", "public": true}'::jsonb,
        'Current version of the terms of service and privacy policy. Changing it asks everyone to accept again.')
on conflict (key) do nothing;

create or replace function current_terms_version() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select value ->> 'version' from system_settings where key = 'legal.terms_version'), 'initial');
$$;

-- terms_version follows terms_accepted_at; clients can't set it on its own.
create or replace function stamp_terms_version()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.terms_version := case when new.terms_accepted_at is null then null else current_terms_version() end;
  elsif new.terms_accepted_at is distinct from old.terms_accepted_at then
    new.terms_version := case when new.terms_accepted_at is null then null else current_terms_version() end;
  elsif is_client_write() then
    new.terms_version := old.terms_version;
  end if;
  return new;
end $$;

drop trigger if exists trg_stamp_terms_version on user_profiles;
create trigger trg_stamp_terms_version before insert or update on user_profiles
  for each row execute function stamp_terms_version();

create or replace function needs_terms_acceptance() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select up.terms_accepted_at is null or up.terms_version is distinct from current_terms_version()
       from user_profiles up where up.id = auth.uid()),
    false);
$$;

create or replace function accept_terms() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  update user_profiles set terms_accepted_at = now() where id = auth.uid();
end $$;

revoke execute on function stamp_terms_version() from public, anon, authenticated;
revoke execute on function needs_terms_acceptance() from public, anon;
revoke execute on function accept_terms() from public, anon;
grant execute on function current_terms_version() to anon, authenticated;
grant execute on function needs_terms_acceptance() to authenticated;
grant execute on function accept_terms() to authenticated;
