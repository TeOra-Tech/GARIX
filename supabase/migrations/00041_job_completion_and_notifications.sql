-- ============================================================
-- GARIX — Two-step job completion; notifications for messages, quote outcomes and
-- completed jobs (22 Dec 2026)
--
-- 1. Two-step completion. Only the customer could close a job (complete_job), so the
--    garage had no way to say the work was finished. Now:
--      * the garage marks the work finished: mark_job_done() stamps
--        service_requests.garage_done_at (status stays 'accepted') and tells the customer;
--      * the customer confirms: complete_job() (unchanged rules — customer only, from
--        'accepted') sets status 'completed', and the review form opens.
--    The customer can still confirm without waiting for the garage (garages forget).
--    garage_done_at can only be written by mark_job_done(), never by a client.
--
-- 2. Notifications. The types existed and the website/app already display them, but
--    nothing created them:
--      * new_message     — the other side of the conversation; while they haven't caught
--                          up (notification and earlier messages unread) only one, so a
--                          run of messages isn't spam;
--      * quote_accepted  — the winning garage's owner;
--      * quote_rejected  — the owners of the other garages that quoted ("not selected");
--      * job_completed   — the customer when the garage marks the work finished, and the
--                          garage's owner when the customer confirms.
--    Each is created by a trigger, wrapped so a notification failure can never stop the
--    message, acceptance or completion itself. notify-fanout adds email/SMS/push.
-- ============================================================

-- ---------------------------------------------------------------- 1. garage marks done
alter table service_requests add column if not exists garage_done_at timestamptz;

create or replace function guard_request_garage_done()
returns trigger language plpgsql set search_path = public as $$
begin
  if is_client_write() and new.garage_done_at is distinct from old.garage_done_at then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  return new;
end $$;

revoke execute on function guard_request_garage_done() from public, anon, authenticated;

drop trigger if exists trg_guard_request_garage_done on service_requests;
create trigger trg_guard_request_garage_done before update on service_requests
  for each row execute function guard_request_garage_done();

create or replace function mark_job_done(p_request_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_status request_status;
  v_done timestamptz;
  v_garage uuid;
begin
  select sr.status, sr.garage_done_at, q.garage_id
    into v_status, v_done, v_garage
    from service_requests sr
    left join quotes q on q.id = sr.accepted_quote_id
   where sr.id = p_request_id
   for update of sr;

  if v_garage is null then
    raise exception 'REQUEST_NOT_FOUND' using errcode = 'P0002';
  end if;
  if not owns_garage(v_garage) and not is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if v_status not in ('accepted', 'in_progress') then
    raise exception 'REQUEST_NOT_ACCEPTED' using errcode = 'P0001';
  end if;
  if v_done is not null then return; end if;  -- already marked; nothing to do

  update service_requests set garage_done_at = now() where id = p_request_id;
end $$;

revoke execute on function mark_job_done(uuid) from public, anon;
grant execute on function mark_job_done(uuid) to authenticated;

-- ---------------------------------------------------------------- 2a. request events
create or replace function trg_request_job_notifications()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_garage garages;
begin
  begin
    select g.* into v_garage
      from quotes q join garages g on g.id = q.garage_id
     where q.id = new.accepted_quote_id;
    if v_garage.id is null then return new; end if;

    -- garage marked the work finished -> ask the customer to confirm
    if new.garage_done_at is not null and old.garage_done_at is null and new.status <> 'completed' then
      insert into notifications (user_id, type, title, body, data)
      values (
        new.customer_id, 'job_completed', 'Your job is finished',
        v_garage.name || ' has marked “' || left(new.title, 120) ||
          '” as finished. Confirm it''s complete and leave a review.',
        jsonb_build_object('kind', 'job_done_by_garage', 'request_id', new.id,
                           'link', '/dashboard/requests/' || new.id)
      );
    end if;

    -- customer confirmed -> tell the garage
    if new.status = 'completed' and old.status is distinct from 'completed' then
      insert into notifications (user_id, type, title, body, data)
      values (
        v_garage.owner_id, 'job_completed', 'Job confirmed complete',
        'The customer confirmed “' || left(new.title, 120) || '” is complete.',
        jsonb_build_object('kind', 'job_confirmed', 'request_id', new.id,
                           'garage_id', v_garage.id,
                           'link', '/dashboard/garages/' || v_garage.id || '/jobs')
      );
    end if;
  exception when others then
    raise warning 'job notifications failed for %: %', new.id, sqlerrm;
  end;
  return new;
end $$;

revoke execute on function trg_request_job_notifications() from public, anon, authenticated;

drop trigger if exists trg_service_requests_job_notifications on service_requests;
create trigger trg_service_requests_job_notifications
  after update of status, garage_done_at on service_requests
  for each row execute function trg_request_job_notifications();

-- ---------------------------------------------------------------- 2b. quote outcomes
create or replace function trg_quote_outcome_notifications()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  v_title text;
begin
  if new.status is not distinct from old.status
     or new.status not in ('accepted', 'rejected') then
    return new;
  end if;
  begin
    select g.owner_id into v_owner from garages g where g.id = new.garage_id;
    select sr.title into v_title from service_requests sr where sr.id = new.request_id;
    if v_owner is null then return new; end if;

    if new.status = 'accepted' then
      insert into notifications (user_id, type, title, body, data)
      values (
        v_owner, 'quote_accepted', 'Your quote was accepted',
        'The customer accepted your quote for “' || left(coalesce(v_title, 'their request'), 120) ||
          '”. Message them to arrange the work.',
        jsonb_build_object('request_id', new.request_id, 'quote_id', new.id,
                           'garage_id', new.garage_id,
                           'link', '/dashboard/garages/' || new.garage_id || '/jobs')
      );
    elsif old.status = 'submitted' then
      insert into notifications (user_id, type, title, body, data)
      values (
        v_owner, 'quote_rejected', 'Quote not selected',
        'The customer chose another garage for “' || left(coalesce(v_title, 'their request'), 120) || '”.',
        jsonb_build_object('request_id', new.request_id, 'quote_id', new.id,
                           'garage_id', new.garage_id,
                           'link', '/dashboard/garages/' || new.garage_id || '/quotes')
      );
    end if;
  exception when others then
    raise warning 'quote outcome notification failed for %: %', new.id, sqlerrm;
  end;
  return new;
end $$;

revoke execute on function trg_quote_outcome_notifications() from public, anon, authenticated;

drop trigger if exists trg_quotes_outcome_notifications on quotes;
create trigger trg_quotes_outcome_notifications
  after update of status on quotes
  for each row execute function trg_quote_outcome_notifications();

-- ---------------------------------------------------------------- 2c. messages
create or replace function trg_message_notifications()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_conv conversations;
  v_owner uuid;
  v_recipient uuid;
  v_sender_name text;
  v_preview text;
begin
  begin
    select * into v_conv from conversations where id = new.conversation_id;
    if v_conv.id is null then return new; end if;
    select owner_id into v_owner from garages where id = v_conv.garage_id;

    if new.sender_id = v_conv.customer_id then
      v_recipient := v_owner;
      select nullif(btrim(full_name), '') into v_sender_name from user_profiles where id = new.sender_id;
      v_sender_name := coalesce(v_sender_name, 'your customer');
    else
      v_recipient := v_conv.customer_id;
      select name into v_sender_name from garages where id = v_conv.garage_id;
    end if;
    if v_recipient is null or v_recipient = new.sender_id then return new; end if;

    -- Already told and not caught up yet (the notification and the earlier messages are
    -- both still unread)? Then one notification is enough. Reading either the bell or the
    -- conversation means the next message notifies again.
    if exists (
      select 1 from notifications n
       where n.user_id = v_recipient and n.type = 'new_message' and n.read_at is null
         and n.data ->> 'conversation_id' = v_conv.id::text
    ) and exists (
      select 1 from messages m
       where m.conversation_id = v_conv.id and m.id <> new.id
         and m.sender_id <> v_recipient and m.read_at is null
    ) then
      return new;
    end if;

    v_preview := case
      when nullif(btrim(new.body), '') is not null then
        case when length(btrim(new.body)) > 100 then left(btrim(new.body), 99) || '…' else btrim(new.body) end
      when new.attachment_type = 'image' then 'Sent a photo'
      else 'Sent a document'
    end;

    insert into notifications (user_id, type, title, body, data)
    values (
      v_recipient, 'new_message', 'New message from ' || coalesce(v_sender_name, 'Garix'),
      v_preview,
      jsonb_build_object('conversation_id', v_conv.id, 'request_id', v_conv.request_id,
                         'garage_id', v_conv.garage_id,
                         'link', '/dashboard/messages/' || v_conv.id)
    );
  exception when others then
    raise warning 'message notification failed for %: %', new.id, sqlerrm;
  end;
  return new;
end $$;

revoke execute on function trg_message_notifications() from public, anon, authenticated;

drop trigger if exists trg_messages_notifications on messages;
create trigger trg_messages_notifications
  after insert on messages
  for each row execute function trg_message_notifications();
