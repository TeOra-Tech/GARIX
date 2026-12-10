-- ============================================================
-- GARIX — Security hardening (audit 4 Dec 2026)
--
-- Row-level security already limits WHICH rows a user can write, but several policies
-- don't limit WHAT they can write. Found and fixed here:
--   1. garages: a new garage could be inserted as 'active' (skipping verification, and so
--      reading every open request), and owners could edit their own plan, ratings, review
--      and job counts, and approval fields.
--   2. service_requests: a request could be inserted already 'completed' — and then
--   3. reviews: …a review written for ANY garage (the policy didn't tie the review to the
--      garage whose quote was accepted). Garages could also rewrite their reviews' ratings,
--      text and visibility through the "respond to review" policy.
--   4. quotes: a garage could set its own submitted quote to 'accepted' (gaining the job and
--      the customer's details), or change its price / priority after sending it.
--   5. messages: a participant could rewrite any message in the conversation; attachments
--      could point at another user's private file.
--   6. conversations: a participant could swap the customer or garage on a conversation
--      (and then read that person's profile).
--   7. user_profiles: users could change their own account type, email and verified flags.
-- Fix: BEFORE INSERT/UPDATE guard triggers. They apply only to direct client writes
-- (current_user is anon/authenticated) by non-admins; security-definer functions (accept_quote,
-- rating refresh, transfers…), Edge Functions / API routes using the service role, and admins
-- are unaffected.
--
-- Also: functions that only signed-in garage owners use are no longer callable by anon;
-- search_path pinned on five functions; PostGIS's spatial_ref_sys made read-only for API
-- roles; upload size / type limits on storage buckets.
-- ============================================================

-- True for a direct write from the app/website by someone who isn't an admin.
create or replace function is_client_write()
returns boolean language sql stable set search_path = public as $$
  select current_user in ('anon', 'authenticated') and not coalesce(is_admin(), false);
$$;

-- ---------------------------------------------------------------- 1. garages
create or replace function guard_garage_write()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if tg_op = 'INSERT' then
    -- New garages always start unverified, on Basic, with no ratings.
    new.status := 'pending_verification';
    new.plan := 'basic';
    new.avg_rating := 0;
    new.review_count := 0;
    new.completed_jobs_count := 0;
    new.approved_at := null;
    new.approved_by := null;
    return new;
  end if;
  if new.status is distinct from old.status
     or new.plan is distinct from old.plan
     or new.avg_rating is distinct from old.avg_rating
     or new.review_count is distinct from old.review_count
     or new.completed_jobs_count is distinct from old.completed_jobs_count
     or new.approved_at is distinct from old.approved_at
     or new.approved_by is distinct from old.approved_by
     or new.owner_id is distinct from old.owner_id
     or new.created_at is distinct from old.created_at then
    raise exception 'These garage details can only be changed by Garix' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_garage_write on garages;
create trigger trg_guard_garage_write before insert or update on garages
  for each row execute function guard_garage_write();

-- ---------------------------------------------------------------- 2. service requests
create or replace function guard_request_insert()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if new.status not in ('draft', 'open') then
    new.status := 'open';
  end if;
  new.accepted_quote_id := null;
  new.completed_at := null;
  return new;
end $$;

drop trigger if exists trg_guard_request_insert on service_requests;
create trigger trg_guard_request_insert before insert on service_requests
  for each row execute function guard_request_insert();

-- ---------------------------------------------------------------- 3. reviews
create or replace function guard_review_write()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if tg_op = 'INSERT' then
    -- Only for the garage whose quote was accepted on this (completed) request.
    if not exists (
      select 1 from quotes q
       where q.request_id = new.request_id and q.garage_id = new.garage_id and q.status = 'accepted'
    ) then
      raise exception 'You can only review the garage that did the job' using errcode = '42501';
    end if;
    new.garage_response := null;
    new.garage_responded_at := null;
    new.is_hidden := false;
    new.is_moderated := false;
    new.fraud_score := null;
    return new;
  end if;
  -- Garages may only add or change their reply.
  if new.request_id is distinct from old.request_id
     or new.garage_id is distinct from old.garage_id
     or new.customer_id is distinct from old.customer_id
     or new.rating_quality is distinct from old.rating_quality
     or new.rating_communication is distinct from old.rating_communication
     or new.rating_price is distinct from old.rating_price
     or new.rating_speed is distinct from old.rating_speed
     or new.rating_overall is distinct from old.rating_overall
     or new.body is distinct from old.body
     or new.is_moderated is distinct from old.is_moderated
     or new.is_hidden is distinct from old.is_hidden
     or new.fraud_score is distinct from old.fraud_score
     or new.created_at is distinct from old.created_at then
    raise exception 'Only the garage reply can be changed' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_review_write on reviews;
create trigger trg_guard_review_write before insert or update on reviews
  for each row execute function guard_review_write();

-- ---------------------------------------------------------------- 4. quotes
create or replace function guard_quote_update()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  -- Status (accepting!), prices, priority and credits change only through accept_quote /
  -- submit-quote. Garages may still update their notes, warranty, timing and validity.
  if new.status is distinct from old.status
     or new.request_id is distinct from old.request_id
     or new.garage_id is distinct from old.garage_id
     or new.is_priority is distinct from old.is_priority
     or new.labour_cost is distinct from old.labour_cost
     or new.parts_cost is distinct from old.parts_cost
     or new.labour_vat_rate is distinct from old.labour_vat_rate
     or new.parts_vat_rate is distinct from old.parts_vat_rate
     or new.credits_charged is distinct from old.credits_charged
     or new.created_at is distinct from old.created_at then
    raise exception 'A sent quote''s price and status can''t be changed' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_quote_update on quotes;
create trigger trg_guard_quote_update before update on quotes
  for each row execute function guard_quote_update();

-- ---------------------------------------------------------------- 5. messages
create or replace function guard_message_write()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if tg_op = 'INSERT' then
    -- Attachments must be the sender's own files (documents/{user_id}/…).
    if new.attachment_path is not null and split_part(new.attachment_path, '/', 1) <> auth.uid()::text then
      raise exception 'Attachments must be your own files' using errcode = '42501';
    end if;
    new.read_at := null;
    return new;
  end if;
  -- Only the recipient may mark a message read; nothing else changes.
  if new.conversation_id is distinct from old.conversation_id
     or new.sender_id is distinct from old.sender_id
     or new.body is distinct from old.body
     or new.attachment_path is distinct from old.attachment_path
     or new.attachment_type is distinct from old.attachment_type
     or new.created_at is distinct from old.created_at then
    raise exception 'Messages can''t be edited' using errcode = '42501';
  end if;
  if new.read_at is distinct from old.read_at and old.sender_id = auth.uid() then
    raise exception 'Only the recipient can mark a message read' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_message_write on messages;
create trigger trg_guard_message_write before insert or update on messages
  for each row execute function guard_message_write();

-- ---------------------------------------------------------------- 6. conversations
create or replace function guard_conversation_update()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if new.customer_id is distinct from old.customer_id
     or new.garage_id is distinct from old.garage_id
     or new.request_id is distinct from old.request_id
     or new.created_at is distinct from old.created_at then
    raise exception 'A conversation''s participants can''t be changed' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_conversation_update on conversations;
create trigger trg_guard_conversation_update before update on conversations
  for each row execute function guard_conversation_update();

-- ---------------------------------------------------------------- 7. user profiles
create or replace function guard_profile_update()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  -- Role (also checked by the policy), account type (fleet billing) and email (synced from
  -- sign-in) are set by Garix; email_verified may only be switched on after sign-up.
  if new.role is distinct from old.role
     or new.account_type is distinct from old.account_type
     or new.email is distinct from old.email
     or new.mobile_verified is distinct from old.mobile_verified
     or (old.email_verified and new.email_verified is distinct from old.email_verified)
     or new.id is distinct from old.id
     or new.created_at is distinct from old.created_at then
    raise exception 'These account details can only be changed by Garix' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_profile_update on user_profiles;
create trigger trg_guard_profile_update before update on user_profiles
  for each row execute function guard_profile_update();

revoke execute on function is_client_write(), guard_garage_write(), guard_request_insert(), guard_review_write(),
  guard_quote_update(), guard_message_write(), guard_conversation_update(), guard_profile_update()
  from public, anon;

-- ---------------------------------------------------------------- 8. functions anon doesn't need
-- Garage-owner tools: they already refuse anyone but the garage's owner, but there's no
-- reason for logged-out visitors to be able to call them at all.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname in (
       'add_garage_service_record', 'assert_garage_pro_access', 'get_garage_analytics',
       'get_garage_serviced_vehicles', 'get_garage_vehicle_history', 'garage_quotes_today',
       'garage_serviced_vehicle', 'fleet_can_add', 'quote_comparison_stats')
  loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated, service_role', f.sig);
  end loop;
end $$;

-- ---------------------------------------------------------------- 9. pinned search_path
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname in ('set_updated_at', 'g_radius', 'garages_matching_request', 'search_garages', 'vehicle_reminder_touch')
  loop
    execute format('alter function %s set search_path = public', f.sig);
  end loop;
end $$;

-- ---------------------------------------------------------------- 10. spatial_ref_sys
-- PostGIS reference data (coordinate systems), owned by supabase_admin, so RLS can't be
-- switched on by us. Keep it readable (distance maths needs it) but not writable via the API.
do $$
begin
  revoke insert, update, delete, truncate on public.spatial_ref_sys from anon, authenticated;
exception when others then
  raise notice 'spatial_ref_sys: could not revoke write access (%)', sqlerrm;
end $$;

-- ---------------------------------------------------------------- 11. storage limits
-- Server-side limits matching (with headroom) what the website and app allow.
update storage.buckets set file_size_limit = 10 * 1024 * 1024, allowed_mime_types = array['image/*']
 where id in ('vehicle-images', 'review-photos', 'garage-photos');
update storage.buckets set file_size_limit = 15 * 1024 * 1024, allowed_mime_types = array['image/*', 'video/*']
 where id = 'service-requests';
update storage.buckets set file_size_limit = 15 * 1024 * 1024,
       allowed_mime_types = array['image/*', 'application/pdf', 'application/msword',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
 where id = 'documents';
update storage.buckets set file_size_limit = 15 * 1024 * 1024, allowed_mime_types = array['image/*', 'application/pdf']
 where id in ('certifications', 'invoices');
