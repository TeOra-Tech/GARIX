-- ============================================================
-- GARIX — Requests close after 14 days
--
-- service_requests.expires_at has defaulted to now() + 14 days since 00001 and is shown on
-- each request, but nothing closed requests when it passed. This job does:
--   * open / quoted requests past expires_at -> 'expired' (garages stop seeing them: the
--     feed policy only shows open and quoted requests; accept_quote refuses them)
--   * their submitted quotes -> 'expired'
--   * the customer is told (and can post the request again), and so is every garage whose
--     quote was still waiting.
-- Credits spent on those quotes are not refunded (Credit Purchase Terms 4.3).
-- Runs hourly; a request closes within the hour after its expiry time.
-- ============================================================

create or replace function expire_stale_requests()
returns int language plpgsql security definer set search_path = public as $$
declare
  r record;
  q record;
  n int := 0;
  v_quotes int;
begin
  for r in
    select sr.id, sr.customer_id, sr.title
      from service_requests sr
     where sr.status in ('open', 'quoted')
       and sr.expires_at < now()
     for update skip locked
  loop
    update service_requests set status = 'expired' where id = r.id;

    v_quotes := 0;
    for q in
      update quotes set status = 'expired'
       where request_id = r.id and status = 'submitted'
      returning garage_id
    loop
      v_quotes := v_quotes + 1;
      insert into notifications (user_id, type, title, body, data)
      select g.owner_id, 'system',
             'Request closed: ' || r.title,
             'The customer didn''t choose a quote within 14 days, so this request has closed and your quote has expired.',
             jsonb_build_object('kind', 'quote_expired', 'request_id', r.id, 'garage_id', q.garage_id,
                                'link', '/dashboard/garages/' || q.garage_id || '/quotes')
        from garages g where g.id = q.garage_id;
    end loop;

    insert into notifications (user_id, type, title, body, data)
    values (
      r.customer_id, 'system',
      'Your request has closed',
      '"' || r.title || '" was open for 14 days and has now closed'
        || case when v_quotes > 0 then ', and its ' || v_quotes || ' quote' || case when v_quotes = 1 then '' else 's' end || ' expired'
                else '' end
        || '. If you still need the work done, you can post it again.',
      jsonb_build_object('kind', 'request_expired', 'request_id', r.id, 'link', '/dashboard/requests/' || r.id)
    );
    n := n + 1;
  end loop;
  return n;
end $$;

revoke execute on function expire_stale_requests() from public, anon, authenticated;

do $$
begin
  perform cron.schedule('expire-stale-requests-hourly', '30 * * * *', 'select public.expire_stale_requests()');
exception when others then
  raise notice 'pg_cron unavailable, request expiry not scheduled: %', sqlerrm;
end $$;
