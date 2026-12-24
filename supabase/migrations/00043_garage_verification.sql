-- 00043_garage_verification
-- Garages prove who they are before they can quote.
--   * company or sole trader, each with its own details and documents
--   * documents live in a private bucket only their uploader and admins can read
--   * admins approve, ask for more, or reject (src/app/api/admin -> review_garage_verification)
--   * garages.verified_at drives the public "Verified garage" badge
-- Also: owners can no longer mark their own certifications "Verified", and garages can offer
-- "Mobile mechanic / call-out" as a service.

-- ---------------------------------------------------------------- 1. tables
alter table garages add column verified_at timestamptz;
comment on column garages.verified_at is 'Set when Garix approves the garage''s documents. Drives the public badge.';

create table garage_verifications (
  garage_id uuid primary key references garages(id) on delete cascade,
  business_type text not null check (business_type in ('company', 'sole_trader')),
  cro_number text check (cro_number ~ '^\d{3,7}$'),
  business_name text check (char_length(business_name) between 2 and 160),
  vat_number text check (vat_number ~ '^IE\d[0-9A-Z+*]\d{5}[A-W][A-I]?$'),
  status text not null default 'submitted' check (status in ('submitted', 'more_info', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references user_profiles(id) on delete set null,
  review_note text check (char_length(review_note) <= 1000),
  -- What the reviewer confirmed; outlives the ID copy, which is deleted after the decision.
  checks text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint garage_verifications_identity check (
    (business_type = 'company' and (cro_number is not null or business_name is not null))
    or (business_type = 'sole_trader' and business_name is not null))
);
create index idx_garage_verifications_status on garage_verifications (status, submitted_at);
create trigger trg_garage_verifications_updated before update on garage_verifications
  for each row execute function set_updated_at();

create table garage_verification_documents (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references garages(id) on delete cascade,
  uploaded_by uuid default auth.uid() references user_profiles(id) on delete set null,
  kind text not null check (kind in ('business_name', 'photo_id', 'proof_of_address', 'premises_photo')),
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 200),
  created_at timestamptz not null default now(),
  constraint garage_verification_documents_path check (storage_path like garage_id::text || '/%')
);
create index idx_garage_verification_documents_garage on garage_verification_documents (garage_id);

-- ---------------------------------------------------------------- 2. access
/** Documents can change until the garage submits, and again when we ask for more. */
create or replace function verification_editable(g uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select owns_garage(g)
     and not exists (select 1 from garage_verifications v where v.garage_id = g and v.status <> 'more_info');
$$;
revoke all on function verification_editable(uuid) from public, anon;
grant execute on function verification_editable(uuid) to authenticated, service_role;

alter table garage_verifications enable row level security;
alter table garage_verification_documents enable row level security;
revoke all on garage_verifications, garage_verification_documents from anon, authenticated;
grant select on garage_verifications to authenticated;
grant select, insert, delete on garage_verification_documents to authenticated;

-- Writes to garage_verifications only happen through the functions below.
create policy "owner or admin reads verification" on garage_verifications for select to authenticated
  using (owns_garage(garage_id) or is_admin());

-- Read is tied to the uploader, so a later owner never sees the previous owner's documents.
create policy "uploader or admin reads documents" on garage_verification_documents for select to authenticated
  using ((uploaded_by = auth.uid() and owns_garage(garage_id)) or is_admin());
create policy "owner adds documents" on garage_verification_documents for insert to authenticated
  with check (uploaded_by = auth.uid() and verification_editable(garage_id));
create policy "owner removes documents" on garage_verification_documents for delete to authenticated
  using (uploaded_by = auth.uid() and verification_editable(garage_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('garage-verification', 'garage-verification', false, 10 * 1024 * 1024,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'])
on conflict (id) do nothing;

create policy "verification files uploader read" on storage.objects for select to authenticated
  using (bucket_id = 'garage-verification' and owner_id = auth.uid()::text
         and owns_garage(((storage.foldername(name))[1])::uuid));
create policy "verification files owner write" on storage.objects for insert to authenticated
  with check (bucket_id = 'garage-verification' and verification_editable(((storage.foldername(name))[1])::uuid));
create policy "verification files owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'garage-verification' and owner_id = auth.uid()::text
         and verification_editable(((storage.foldername(name))[1])::uuid));
-- Admins (two-factor session) review verification and certification documents.
create policy "admins read review documents" on storage.objects for select to authenticated
  using (bucket_id in ('garage-verification', 'certifications') and is_admin());

-- ---------------------------------------------------------------- 3. submit (garage owner)
create or replace function submit_garage_verification(
  p_garage_id uuid, p_business_type text, p_cro_number text default null,
  p_business_name text default null, p_vat_number text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_name text;
  v_needed text[] := case p_business_type
    when 'company' then array['proof_of_address', 'premises_photo']
    when 'sole_trader' then array['business_name', 'photo_id', 'proof_of_address', 'premises_photo'] end;
begin
  select name into v_name from garages where id = p_garage_id and owner_id = auth.uid() for update;
  if not found then raise exception 'NOT_YOUR_GARAGE' using errcode = '42501'; end if;
  if v_needed is null then raise exception 'INVALID_BUSINESS_TYPE' using errcode = '22023'; end if;
  if not verification_editable(p_garage_id) then raise exception 'ALREADY_SUBMITTED' using errcode = 'P0001'; end if;
  if exists (select 1 from unnest(v_needed) k where not exists (
       select 1 from garage_verification_documents d
        where d.garage_id = p_garage_id and d.kind = k and d.uploaded_by = auth.uid())) then
    raise exception 'DOCUMENTS_MISSING' using errcode = 'P0001';
  end if;

  insert into garage_verifications as v (garage_id, business_type, cro_number, business_name, vat_number)
  values (p_garage_id, p_business_type,
          case when p_business_type = 'company' then nullif(trim(p_cro_number), '') end,
          nullif(trim(p_business_name), ''),
          nullif(upper(regexp_replace(coalesce(p_vat_number, ''), '\s', '', 'g')), ''))
  on conflict (garage_id) do update
     set business_type = excluded.business_type, cro_number = excluded.cro_number,
         business_name = excluded.business_name, vat_number = excluded.vat_number,
         status = 'submitted', submitted_at = now(), checks = '{}';

  insert into notifications (user_id, type, title, body, data)
  select p.id, 'system', 'Garage ready to verify', v_name || ' has sent its documents for checking.',
         jsonb_build_object('kind', 'garage_verification_new', 'garage_id', p_garage_id, 'link', '/admin/garages')
    from user_profiles p where p.role = 'admin';
end $$;
revoke all on function submit_garage_verification(uuid, text, text, text, text) from public, anon;
grant execute on function submit_garage_verification(uuid, text, text, text, text) to authenticated;

-- ---------------------------------------------------------------- 4. decide (admin route only)
/**
 * Records the decision, moves the garage's status, tells the owner and writes the audit log.
 * Returns the files to delete now: photo ID once a decision is made, and anything left by a
 * previous owner. The caller deletes them through the Storage API, then their rows.
 */
create or replace function review_garage_verification(
  p_garage_id uuid, p_admin_id uuid, p_decision text, p_note text default null, p_checks text[] default '{}')
returns setof garage_verification_documents language plpgsql security definer set search_path = public as $$
declare
  v_g garages%rowtype;
  v_v garage_verifications%rowtype;
  v_note text := nullif(trim(p_note), '');
  v_status garage_status;
begin
  select * into v_g from garages where id = p_garage_id for update;
  select * into v_v from garage_verifications where garage_id = p_garage_id for update;
  if v_v.garage_id is null then raise exception 'NOTHING_SUBMITTED' using errcode = 'P0001'; end if;
  if p_decision not in ('approved', 'more_info', 'rejected') then raise exception 'INVALID_DECISION' using errcode = '22023'; end if;
  if p_decision = 'approved' and v_v.status <> 'submitted' then raise exception 'NOT_SUBMITTED' using errcode = 'P0001'; end if;
  if p_decision <> 'approved' and v_note is null then raise exception 'NOTE_REQUIRED' using errcode = 'P0001'; end if;

  update garage_verifications
     set status = p_decision, reviewed_at = now(), reviewed_by = p_admin_id, review_note = v_note,
         checks = case when p_decision = 'approved' then coalesce(p_checks, '{}') else checks end
   where garage_id = p_garage_id;

  -- A garage that is already live stays live while it verifies; suspending it is a separate step.
  v_status := case
    when v_g.status in ('active', 'suspended') then v_g.status
    when p_decision = 'approved' then 'active'
    when p_decision = 'rejected' then 'rejected'
    else 'pending_verification' end;
  update garages
     set status = v_status,
         verified_at = case when p_decision = 'approved' then now() end,
         approved_at = case when p_decision = 'approved' then now() else approved_at end,
         approved_by = case when p_decision = 'approved' then p_admin_id else approved_by end
   where id = p_garage_id;

  insert into notifications (user_id, type, title, body, data)
  values (v_g.owner_id,
    (case p_decision when 'approved' then 'garage_approved' when 'rejected' then 'garage_rejected' else 'system' end)::notification_type,
    case p_decision when 'approved' then 'Your garage is verified'
                    when 'rejected' then 'We couldn’t verify your garage'
                    else 'We need more to verify your garage' end,
    case p_decision
      when 'approved' then v_g.name || ' now shows as a verified garage.'
        || case when v_status = 'active' and v_g.status <> 'active' then ' Matching repair requests now appear in your feed.' else '' end
      else v_g.name || ': ' || v_note end,
    jsonb_build_object('kind', 'garage_verification', 'garage_id', p_garage_id,
                       'link', '/dashboard/garages/' || p_garage_id || '/verification'));

  insert into audit_logs (actor_id, action, entity_type, entity_id, before_state, after_state)
  values (p_admin_id, 'garage.verification_' || p_decision, 'garage', p_garage_id,
          jsonb_build_object('status', v_g.status, 'verification', v_v.status),
          jsonb_build_object('status', v_status, 'verification', p_decision, 'checks', to_jsonb(p_checks), 'note', v_note));

  return query
    select d.* from garage_verification_documents d
     where d.garage_id = p_garage_id and p_decision <> 'more_info'
       and (d.kind = 'photo_id' or d.uploaded_by is distinct from v_g.owner_id);
end $$;
revoke all on function review_garage_verification(uuid, uuid, text, text, text[]) from public, anon, authenticated;
grant execute on function review_garage_verification(uuid, uuid, text, text, text[]) to service_role;

-- ---------------------------------------------------------------- 5. guards
-- As 00033, plus verified_at.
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
    new.verified_at := null;
    return new;
  end if;
  if new.status is distinct from old.status
     or new.plan is distinct from old.plan
     or new.avg_rating is distinct from old.avg_rating
     or new.review_count is distinct from old.review_count
     or new.completed_jobs_count is distinct from old.completed_jobs_count
     or new.approved_at is distinct from old.approved_at
     or new.approved_by is distinct from old.approved_by
     or new.verified_at is distinct from old.verified_at
     or new.owner_id is distinct from old.owner_id
     or new.created_at is distinct from old.created_at then
    raise exception 'These garage details can only be changed by Garix' using errcode = '42501';
  end if;
  return new;
end $$;

-- Only Garix marks a certification verified, and editing a verified one sends it back for review.
create or replace function guard_certification_write()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  new.verified := tg_op = 'UPDATE' and old.verified
    and (new.garage_id, new.name, new.issuing_body, new.document_path, new.expires_at)
        is not distinct from (old.garage_id, old.name, old.issuing_body, old.document_path, old.expires_at);
  return new;
end $$;
create trigger trg_guard_certification_write before insert or update on garage_certifications
  for each row execute function guard_certification_write();

-- A new owner proves who they are themselves.
create or replace function reset_verification_on_transfer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.verified_at := null;
  delete from garage_verifications where garage_id = new.id;
  insert into notifications (user_id, type, title, body, data)
  values (new.owner_id, 'system', 'Verify your garage',
          'As the new owner of ' || new.name || ', please send us your business details and documents on garix.ie.',
          jsonb_build_object('kind', 'garage_verification', 'garage_id', new.id,
                             'link', '/dashboard/garages/' || new.id || '/verification'));
  return new;
end $$;
create trigger trg_reset_verification_on_transfer before update of owner_id on garages
  for each row when (new.owner_id is distinct from old.owner_id)
  execute function reset_verification_on_transfer();

-- As 00019, plus the prompt to verify (it also reaches garages registered in the app).
create or replace function handle_new_garage()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into credit_wallets (garage_id) values (new.id);
  update user_profiles
     set role = 'garage_owner'
   where id = new.owner_id and role = 'customer';
  insert into notifications (user_id, type, title, body, data)
  values (new.owner_id, 'system', 'Next step: verify your garage',
          'Tell us if ' || new.name || ' is a company or a sole trader and upload your documents on garix.ie. You can quote once we’ve checked them.',
          jsonb_build_object('kind', 'garage_verification', 'garage_id', new.id,
                             'link', '/dashboard/garages/' || new.id || '/verification'));
  return new;
end $$;

-- ---------------------------------------------------------------- 6. garages already on Garix
-- They stay live and are asked to verify too.
insert into notifications (user_id, type, title, body, data)
select g.owner_id, 'system', 'Please verify your garage',
       'We now check documents for every garage. Please send yours for ' || g.name || ' on garix.ie. You can keep quoting in the meantime.',
       jsonb_build_object('kind', 'garage_verification', 'garage_id', g.id,
                          'link', '/dashboard/garages/' || g.id || '/verification')
  from garages g where g.status in ('active', 'pending_verification', 'pending_approval');

-- ---------------------------------------------------------------- 7. mobile mechanics
insert into repair_categories (name, slug, sort_order)
values ('Mobile mechanic / call-out', 'mobile-mechanic', 17)
on conflict (slug) do nothing;
insert into repair_categories (parent_id, name, slug, sort_order)
select p.id, c.name, c.slug, c.sort_order
  from repair_categories p,
       (values ('Repair at my home or work', 'mobile-mechanic-at-home', 1),
               ('Car won’t start', 'mobile-mechanic-wont-start', 2),
               ('Jump start', 'mobile-mechanic-jump-start', 3),
               ('Not sure what’s wrong', 'mobile-mechanic-not-sure', 4)) as c(name, slug, sort_order)
 where p.slug = 'mobile-mechanic'
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- 8. help centre
update help_articles set answer = 'Garix works across Ireland. When you post a request, it goes to garages that serve the county you give.'
 where ref = '1.3';
update help_articles set answer = 'Before a new garage can quote, our team checks the business details and documents it sends us: its company number or business name, its VAT number if it has one, proof of address and a photo of the premises or work van. Sole traders also show photo ID. Garages that have passed show a **Verified garage** badge on their profile. We don''t check insurance, so ask the garage if you want to see its cover. Reviews come only from customers who completed a job through Garix.'
 where ref = '1.6';
update help_articles set answer = replace(answer, 'verified garages nearby are notified', 'garages that serve your county and do that type of work are notified') where ref = '2.1';
update help_articles set answer = replace(answer, 'Only verified garages in range see it', 'Only approved garages that serve your county see it') where ref = '2.5';
update help_articles set answer = 'There''s no fixed number. Any approved garage that serves your county and does that type of work can send you a quote.' where ref = '2.7';
update help_articles set answer = 'It''s free. On garix.ie, go to **For garages** and register; in the app, choose **Garage** when you create your account (or **Account → Register a garage**). Add your business details, address, the counties you serve and the services you offer, including **Mobile mechanic / call-out** if you travel to customers. Then choose company or sole trader and upload your documents on garix.ie so we can verify you.'
 where ref = '6.1';
update help_articles set answer = E'It depends on your business type.\n\n**Company:** your CRO company number or registered business name, proof of address, and a photo of your premises.\n\n**Sole trader:** proof of your business name, your photo ID, proof of address, and a photo of your premises.\n\nBoth give a VAT number if registered. Mobile mechanics can send a photo of their work van instead of premises. Upload everything on your garage''s **Verification** page on garix.ie. Only our team can see your documents, and we delete the copy of your photo ID once we''ve made a decision.',
       keywords = 'verification, documents, requirements, approval, what do you need, company, sole trader, photo id, proof of address, vat, cro'
 where ref = '6.3';
