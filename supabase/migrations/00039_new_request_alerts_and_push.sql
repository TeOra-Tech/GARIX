-- ============================================================
-- GARIX — Tell garages about new requests near them; phone push tokens (22 Dec 2026)
--
-- 1. New request alerts. The 'new_service_request' notification type and
--    garages_matching_request() (radius + services, active garages) existed, but nothing
--    connected them, so garages were never told about new requests. Now, when a request is
--    posted (or a draft is published), the owner of every matching garage gets one
--    notification (in-app + realtime; notify-fanout adds email/SMS/push per preferences).
--    Owners can switch these off: notification_preferences.new_request_alerts.
--
-- 2. Phone push. push_tokens stores each device's Expo push token (one row per device),
--    written by the app for the signed-in user; notify-fanout reads them with the service
--    role. notification_preferences.push_enabled lets people switch push off.
-- ============================================================

-- ---------------------------------------------------------------- preferences
alter table notification_preferences
  add column if not exists new_request_alerts boolean not null default true,
  add column if not exists push_enabled boolean not null default true;

-- ---------------------------------------------------------------- 1. new request alerts
create or replace function notify_garages_of_request(p_request_id uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_sr service_requests;
  v_count integer;
begin
  select * into v_sr from service_requests where id = p_request_id;
  if v_sr.id is null or v_sr.status <> 'open' then return 0; end if;

  insert into notifications (user_id, type, title, body, data)
  select distinct on (m.owner_id)
         m.owner_id,
         'new_service_request',
         'New request near you',
         left(v_sr.title, 120) || coalesce(' — ' || nullif(v_sr.location_town, ''), ''),
         jsonb_build_object('request_id', v_sr.id, 'garage_id', m.garage_id)
    from garages_matching_request(p_request_id) m
   where m.owner_id <> v_sr.customer_id
     and not exists (
           select 1 from notification_preferences np
            where np.user_id = m.owner_id and np.new_request_alerts = false)
     -- never twice for the same request (e.g. published, unpublished, published again)
     and not exists (
           select 1 from notifications n
            where n.user_id = m.owner_id and n.type = 'new_service_request'
              and n.data ->> 'request_id' = v_sr.id::text)
   order by m.owner_id, m.garage_id;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

revoke execute on function notify_garages_of_request(uuid) from public, anon, authenticated;

create or replace function trg_request_alerts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'open' and (tg_op = 'INSERT' or old.status is distinct from 'open') then
    begin
      perform notify_garages_of_request(new.id);
    exception when others then
      -- Alerts must never stop a customer posting a request.
      raise warning 'new request alerts failed for %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end $$;

revoke execute on function trg_request_alerts() from public, anon, authenticated;

drop trigger if exists trg_service_requests_alerts on service_requests;
create trigger trg_service_requests_alerts
  after insert or update of status on service_requests
  for each row execute function trg_request_alerts();

-- ---------------------------------------------------------------- 2. push tokens
create table if not exists push_tokens (
  token text primary key,
  user_id uuid not null references user_profiles (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists idx_push_tokens_user on push_tokens (user_id);

alter table push_tokens enable row level security;

-- A device registers its token for whoever is signed in on it; signing in as someone else
-- on the same phone moves the token to them (register_push_token below).
drop policy if exists "own push tokens" on push_tokens;
create policy "own push tokens" on push_tokens for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Upsert that also takes over a token last used by another account on the same device
-- (a plain upsert can't: RLS hides the other user's row).
create or replace function register_push_token(p_token text, p_platform text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if p_token !~ '^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$' then raise exception 'Invalid push token'; end if;
  if p_platform not in ('ios', 'android') then raise exception 'Invalid platform'; end if;
  insert into push_tokens (token, user_id, platform)
  values (p_token, auth.uid(), p_platform)
  on conflict (token) do update
     set user_id = excluded.user_id, platform = excluded.platform, last_seen_at = now();
end $$;

revoke execute on function register_push_token(text, text) from public, anon;
grant execute on function register_push_token(text, text) to authenticated;
