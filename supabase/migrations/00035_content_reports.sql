-- ============================================================
-- GARIX — Report a review or a garage (DSA notice & action)
--
-- The reports table (00001) had no way in from the website and no admin screen. This adds:
--   * a category for each report (what's wrong), and the moderator's decision + note
--   * reporters can only file 'pending' reports, one open report per item each
--   * admins are notified of every new report; the reporter is told it was received
--     and, when an admin decides, what was decided (DSA Art. 16(4)-(5))
-- Signed-out visitors report by email (notice@garix.ie), as the Notice & Action procedure says.
-- ============================================================

alter table reports
  add column category text not null default 'other'
    check (category in ('fake_review', 'abusive', 'illegal', 'scam', 'wrong_information', 'other')),
  add column resolution_note text,
  add column handled_at timestamptz;

alter table reports
  add constraint reports_entity_type_check check (entity_type in ('review', 'garage', 'message', 'request')),
  add constraint reports_reason_length check (char_length(reason) between 10 and 2000);

-- One open report per person per item (stops repeat submissions).
create unique index reports_one_open_per_reporter on reports (reporter_id, entity_type, entity_id)
  where status = 'pending';
create index reports_status_idx on reports (status, created_at desc);

-- Reporters file reports; only admins decide them.
create or replace function guard_report_write()
returns trigger language plpgsql set search_path = public as $$
begin
  if not is_client_write() then return new; end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.handled_by := null;
    new.handled_at := null;
    new.resolution_note := null;
    return new;
  end if;
  raise exception 'Reports can only be changed by Garix' using errcode = '42501';
end $$;

drop trigger if exists trg_guard_report_write on reports;
create trigger trg_guard_report_write before insert or update on reports
  for each row execute function guard_report_write();

-- Notifications: admins on a new report; the reporter on receipt and on the decision.
create or replace function notify_report_events()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_what text := case new.entity_type when 'review' then 'review' when 'garage' then 'garage' else new.entity_type end;
begin
  if tg_op = 'INSERT' then
    insert into notifications (user_id, type, title, body, data)
    select p.id, 'system', 'New report: ' || v_what,
           'Someone reported a ' || v_what || ' (' || replace(new.category, '_', ' ') || ').',
           jsonb_build_object('kind', 'report_new', 'report_id', new.id, 'link', '/admin/reports')
      from user_profiles p where p.role = 'admin';

    insert into notifications (user_id, type, title, body, data)
    values (new.reporter_id, 'system', 'We''ve received your report',
            'Thanks for reporting this ' || v_what || '. Our team will look at it and let you know what we decide.',
            jsonb_build_object('kind', 'report_received', 'report_id', new.id));
    return new;
  end if;

  if old.status = 'pending' and new.status in ('actioned', 'dismissed') then
    insert into notifications (user_id, type, title, body, data)
    values (new.reporter_id, 'system',
            case new.status when 'actioned' then 'We''ve acted on your report' else 'We''ve reviewed your report' end,
            case new.status
              when 'actioned' then 'Thanks for your report about a ' || v_what || '. We found it broke our rules and have taken action.'
              else 'Thanks for your report about a ' || v_what || '. We reviewed it and found it doesn''t break our rules, so we haven''t removed anything.'
            end
              || coalesce(' ' || nullif(trim(new.resolution_note), ''), '')
              || ' If you disagree, reply to support@garix.ie.',
            jsonb_build_object('kind', 'report_decided', 'report_id', new.id));
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_report_events on reports;
create trigger trg_notify_report_events after insert or update on reports
  for each row execute function notify_report_events();

revoke execute on function guard_report_write(), notify_report_events() from public, anon;
