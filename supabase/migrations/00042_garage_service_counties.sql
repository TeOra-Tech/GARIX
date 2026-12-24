-- ============================================================
-- GARIX — Garages choose the counties they serve (24 Dec 2026)
--
-- 1. garages.service_counties: the counties a garage takes jobs from. Starts as the county
--    of its premises; the owner changes it on the garage profile or in the app.
-- 2. Request feed: a garage owner only sees open requests from their garages' counties.
--    Before, every active garage saw every open request in Ireland. Requests they have
--    already quoted on, and jobs they won, stay visible whatever the county.
-- 3. New request alerts use the same counties (and the services offered) instead of the
--    distance from the map pin, so the feed and the alerts agree.
-- 4. Editing a request's county or type of repair now alerts garages it newly matches.
--    Before, alerts only went out when a request was first posted. Nobody is alerted twice
--    for the same request.
-- ============================================================

-- ---------------------------------------------------------------- 1. counties served
create or replace function ireland_counties()
returns text[] language sql immutable set search_path = public as $$
  select array['Carlow','Cavan','Clare','Cork','Donegal','Dublin','Galway','Kerry','Kildare','Kilkenny',
               'Laois','Leitrim','Limerick','Longford','Louth','Mayo','Meath','Monaghan','Offaly','Roscommon',
               'Sligo','Tipperary','Waterford','Westmeath','Wexford','Wicklow'];
$$;

alter table garages add column if not exists service_counties text[] not null default '{}';
alter table garages drop constraint if exists garages_service_counties_valid;
alter table garages add constraint garages_service_counties_valid
  check (service_counties <@ ireland_counties());

update garages g
   set service_counties = array[gl.county]
  from garage_locations gl
 where gl.garage_id = g.id and gl.is_primary
   and g.service_counties = '{}'
   and gl.county = any (ireland_counties());

-- App versions from before this change register garages without choosing counties:
-- start them on the county of their premises.
create or replace function trg_default_service_counties()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.county = any (ireland_counties()) then
    update garages set service_counties = array[new.county]
     where id = new.garage_id and service_counties = '{}';
  end if;
  return new;
end $$;
revoke execute on function trg_default_service_counties() from public, anon, authenticated;

drop trigger if exists trg_garage_locations_default_counties on garage_locations;
create trigger trg_garage_locations_default_counties
  after insert on garage_locations
  for each row execute function trg_default_service_counties();

-- ---------------------------------------------------------------- 2. request feed
-- Definer helpers so the policy doesn't recurse through other tables' policies. Both only
-- ever answer for the signed-in user.
create or replace function my_service_counties()
returns text[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct c), '{}')
    from garages g, unnest(g.service_counties) c
   where g.owner_id = auth.uid() and g.status = 'active';
$$;

create or replace function quoted_request(req uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from quotes q join garages g on g.id = q.garage_id
     where q.request_id = req and g.owner_id = auth.uid() and g.status = 'active');
$$;

drop policy if exists "garage read open requests" on service_requests;
create policy "garage read open requests" on service_requests for select
  using (
    status in ('open', 'quoted')
    and (location_county = any ((select my_service_counties())::text[]) or quoted_request(id))
  );

-- ---------------------------------------------------------------- 3. who is alerted
create or replace function garages_matching_request(p_request_id uuid)
returns table (garage_id uuid, owner_id uuid)
language sql stable set search_path = public as $$
  select g.id, g.owner_id
    from service_requests sr
    join garages g on g.status = 'active' and sr.location_county = any (g.service_counties)
   where sr.id = p_request_id
     and (sr.service_category_id is null or exists (
           select 1 from garage_services gs
            where gs.garage_id = g.id
              and gs.repair_category_id in (sr.service_category_id, sr.problem_category_id)));
$$;

-- ---------------------------------------------------------------- 4. alerts after an edit
create or replace function trg_request_alerts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'open' and (
       tg_op = 'INSERT'
       or old.status is distinct from 'open'
       or old.location_county is distinct from new.location_county
       or old.service_category_id is distinct from new.service_category_id
       or old.problem_category_id is distinct from new.problem_category_id
     ) then
    begin
      perform notify_garages_of_request(new.id);
    exception when others then
      -- Alerts must never stop a customer posting or editing a request.
      raise warning 'new request alerts failed for %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end $$;

drop trigger if exists trg_service_requests_alerts on service_requests;
create trigger trg_service_requests_alerts
  after insert or update of status, location_county, service_category_id, problem_category_id on service_requests
  for each row execute function trg_request_alerts();

-- ---------------------------------------------------------------- help centre
update help_articles
   set answer = 'Your **Request feed** shows open requests from the counties you serve. Choose your counties on your garage''s **Profile** page, or in the app under **Account**. You only see requests once your garage is verified. You''ll get a notification when a new request in your counties matches the services you offer.',
       keywords = keywords || ', county, counties, area'
 where ref = '8.1' and answer like '%within your service radius%';
