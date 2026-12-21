-- ============================================================
-- GARIX — Security audit fixes, part 2 (21 Dec 2026)
--
-- 1. service_records: a garage owner could add a record to ANY vehicle (the insert policy only
--    checked owns_garage(garage_id)), and it then showed in that vehicle's history. Garages may
--    now only add records for vehicles they have done an accepted job on
--    (garage_serviced_vehicle, 00023). Vehicle owners' own (DIY) records are unchanged.
--
-- 2. appointments: either party could rewrite an appointment's customer, garage, vehicle or
--    request, and a customer could book against someone else's vehicle or request. Now, on
--    direct client writes by non-admins (is_client_write, 00033): the vehicle and request must
--    be the customer's own, and only the time, status and notes can change afterwards.
--
-- Neither table is used by the current website or app (phase-2 schema), but both are exposed
-- through the database API, so they are closed here.
-- ============================================================

-- ---------------------------------------------------------------- 1. service records
drop policy if exists "insert service records" on service_records;
create policy "insert service records" on service_records for insert
  with check (
    (garage_id is null
       and exists (select 1 from vehicles v where v.id = vehicle_id and v.owner_id = auth.uid()))
    or (owns_garage(garage_id) and garage_serviced_vehicle(garage_id, vehicle_id))
    or is_admin()
  );

-- ---------------------------------------------------------------- 2. appointments
create or replace function guard_appointment_write()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if tg_op = 'INSERT' then
    if new.vehicle_id is not null and not exists (
      select 1 from vehicles v where v.id = new.vehicle_id and v.owner_id = new.customer_id
    ) then
      raise exception 'You can only book your own vehicle' using errcode = '42501';
    end if;
    if new.request_id is not null and not exists (
      select 1 from service_requests sr where sr.id = new.request_id and sr.customer_id = new.customer_id
    ) then
      raise exception 'You can only book against your own request' using errcode = '42501';
    end if;
    return new;
  end if;
  if new.customer_id is distinct from old.customer_id
     or new.garage_id is distinct from old.garage_id
     or new.vehicle_id is distinct from old.vehicle_id
     or new.request_id is distinct from old.request_id
     or new.slot_id is distinct from old.slot_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Only the time, status and notes of an appointment can be changed' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_appointment_write on appointments;
create trigger trg_guard_appointment_write before insert or update on appointments
  for each row execute function guard_appointment_write();

revoke execute on function guard_appointment_write() from public, anon;
