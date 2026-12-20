-- ============================================================
-- GARIX — Security audit fixes (20 Dec 2026)
--
-- 1. Admin powers require two-factor sign-in.
--    is_admin() is what every admin policy and guard relies on. It now also requires the
--    session to be at Authenticator Assurance Level 2 (signed in with a TOTP code), so a
--    guessed or leaked admin password alone grants nothing. Without MFA an admin is treated
--    like any other user until they complete the second step (/admin shows the set-up and
--    challenge screens). Service-role and security-definer jobs are unaffected (they never
--    relied on is_admin()).
--
-- 2. Conversations only between a customer and a garage that quoted on their request.
--    Before: any signed-in user could open a conversation with any garage (no request needed)
--    and then read that garage owner's private profile (personal email and mobile).
--    Now: a customer can open a conversation only on their own request, with a garage that
--    sent a quote on it.
--
-- 3. The counterpart profile rule only lets a garage see the customer it is talking to (as the
--    Customer Terms describe). Customers never read garage owners' personal profiles; the app
--    shows the garage's business details instead.
-- ============================================================

-- ---------------------------------------------------------------- 1. admin needs aal2
create or replace function is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
     and exists (select 1 from user_profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------- 2. who may open a conversation
drop policy if exists "customer open conversation" on conversations;
create policy "customer open conversation" on conversations for insert
  with check (
    customer_id = auth.uid()
    and request_id is not null
    and exists (select 1 from service_requests sr where sr.id = request_id and sr.customer_id = auth.uid())
    and exists (select 1 from quotes q where q.request_id = conversations.request_id and q.garage_id = conversations.garage_id)
  );

-- ---------------------------------------------------------------- 3. counterpart profiles
drop policy if exists "conversation counterparts read profile" on user_profiles;
create policy "garage reads customers it is talking to" on user_profiles for select
  using (
    exists (
      select 1 from conversations c
       where c.customer_id = user_profiles.id
         and owns_garage(c.garage_id)
    )
  );
