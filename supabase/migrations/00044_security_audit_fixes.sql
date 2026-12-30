-- ============================================================
-- GARIX — Security audit fixes (30 Dec 2026)
--
-- 1. A repair request could name someone else's vehicle. A garage working with a second
--    account could then "service" that vehicle and reach its history. The vehicle must now
--    be the customer's own (update_my_request already checked this).
-- 2. spatial_ref_sys (PostGIS reference data) is owned by Supabase and writable through the
--    API; our role can't revoke that (tried in 00033). API writes to it are now refused
--    before they run. Remove section 2 once Supabase has revoked the grants.
-- 3. Garages could read a vehicle's VIN and a request's exact map point before quoting.
--    VINs move to vehicle_private (owner only); map points are kept to about 1 km.
--    vehicles.vin stays, always empty, because installed apps still send it.
-- 4. Garages could address reminders and bookings to any user. The customer must now have
--    accepted a quote from that garage.
-- 5. Addresses, services, photos, certifications and booking times of garages that aren't
--    live were public. They now follow the garage's own visibility.
-- 6. Disputes could be opened on any request. Now only by its customer or the garage that
--    won the job.
-- ============================================================

-- ---------------------------------------------------------------- 1. request vehicle
create or replace function guard_request_insert()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if not exists (select 1 from vehicles where id = new.vehicle_id and owner_id = auth.uid()) then
    raise exception 'VEHICLE_NOT_OWNED' using errcode = '42501';
  end if;
  if new.status not in ('draft', 'open') then
    new.status := 'open';
  end if;
  new.accepted_quote_id := null;
  new.completed_at := null;
  return new;
end $$;

-- ---------------------------------------------------------------- 2. spatial_ref_sys
-- PostgREST runs this before every API request, so it must stay this small. Paths with a
-- '%' are refused for writes too: no Garix table or function name needs one, and it would
-- be a way to disguise the name.
create or replace function check_api_request()
returns void language plpgsql stable set search_path = public as $$
declare
  v_path text := coalesce(current_setting('request.path', true), '');
begin
  if coalesce(current_setting('request.method', true), 'GET') not in ('GET', 'HEAD')
     and (position('spatial_ref_sys' in v_path) > 0 or position('%' in v_path) > 0) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
end $$;
grant execute on function check_api_request() to anon, authenticated, service_role;

alter role authenticator set pgrst.db_pre_request = 'public.check_api_request';
notify pgrst, 'reload config';

-- ---------------------------------------------------------------- 3. VIN and map point
create table vehicle_private (
  -- Deferred: the row is written while its vehicle is still being inserted.
  vehicle_id  uuid primary key references vehicles(id) on delete cascade deferrable initially deferred,
  vin         text check (char_length(vin) <= 17),
  updated_at  timestamptz not null default now()
);
alter table vehicle_private enable row level security;
revoke all on vehicle_private from anon, authenticated;
grant select, insert, update on vehicle_private to authenticated;
create policy "owner reads private vehicle details" on vehicle_private for select to authenticated
  using (exists (select 1 from vehicles v where v.id = vehicle_id and v.owner_id = auth.uid()) or is_admin());
create policy "owner adds private vehicle details" on vehicle_private for insert to authenticated
  with check (exists (select 1 from vehicles v where v.id = vehicle_id and v.owner_id = auth.uid()));
create policy "owner changes private vehicle details" on vehicle_private for update to authenticated
  using (exists (select 1 from vehicles v where v.id = vehicle_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from vehicles v where v.id = vehicle_id and v.owner_id = auth.uid()));

insert into vehicle_private (vehicle_id, vin)
select id, left(trim(vin), 17) from vehicles where nullif(trim(vin), '') is not null;

-- Security definer: on insert the vehicle isn't visible yet, so the policies above can't pass.
-- The caller has already been allowed to write this vehicle.
create or replace function move_vin_to_private()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if nullif(trim(new.vin), '') is not null then
    insert into vehicle_private (vehicle_id, vin) values (new.id, trim(new.vin))
    on conflict (vehicle_id) do update set vin = excluded.vin, updated_at = now();
  end if;
  new.vin := null;
  return new;
end $$;
revoke execute on function move_vin_to_private() from public, anon, authenticated;
create trigger trg_move_vin_to_private before insert or update of vin on vehicles
  for each row execute function move_vin_to_private();
update vehicles set vin = null where vin is not null;

create or replace function coarsen_request_location()
returns trigger language plpgsql set search_path = public as $$
begin
  -- 0.01 degrees: about 1.1 km north-south, 0.7 km east-west in Ireland.
  new.location := st_snaptogrid(new.location::geometry, 0.01)::geography;
  return new;
end $$;
create trigger trg_coarsen_request_location before insert or update of location on service_requests
  for each row when (new.location is not null) execute function coarsen_request_location();
update service_requests set location = location where location is not null;

-- ---------------------------------------------------------------- 4. garage's own customers
create or replace function garage_has_customer(p_garage_id uuid, p_customer_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select owns_garage(p_garage_id) and exists (
    select 1 from quotes q join service_requests sr on sr.id = q.request_id
     where q.garage_id = p_garage_id and q.status = 'accepted' and sr.customer_id = p_customer_id);
$$;
revoke execute on function garage_has_customer(uuid, uuid) from public, anon;
grant execute on function garage_has_customer(uuid, uuid) to authenticated;

alter policy "bookings owner rw" on bookings
  with check (
    (owns_garage(garage_id) and (not plans_enabled() or garage_is_pro(garage_id))
      and (customer_id is null or garage_has_customer(garage_id, customer_id)))
    or is_admin());
alter policy "garage reminders owner rw" on garage_reminders
  with check (
    (owns_garage(garage_id) and (not plans_enabled() or garage_is_pro(garage_id))
      and (customer_id is null or garage_has_customer(garage_id, customer_id)))
    or is_admin());

-- ---------------------------------------------------------------- 5. garages that aren't live
-- The subquery runs under the garages policies: live garages, your own, or any as an admin.
alter policy "public read garage locations" on garage_locations
  using (exists (select 1 from garages g where g.id = garage_id));
alter policy "public read garage services" on garage_services
  using (exists (select 1 from garages g where g.id = garage_id));
alter policy "public read garage photos" on garage_photos
  using (exists (select 1 from garages g where g.id = garage_id));
alter policy "public read certifications" on garage_certifications
  using (exists (select 1 from garages g where g.id = garage_id));
alter policy "public read booking rules" on booking_rules
  using (exists (select 1 from garages g where g.id = garage_id));
alter policy "public read availability" on availability_slots
  using (exists (select 1 from garages g where g.id = garage_id));

-- ---------------------------------------------------------------- 6. disputes
alter policy "user open dispute" on disputes
  with check (opened_by = auth.uid() and (is_own_request(request_id) or won_request(request_id)));
