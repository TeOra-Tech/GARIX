-- ============================================================
-- GARIX — Help centre (FAQ assistant, no AI)
--
-- help_articles           the FAQ, readable by everyone, edited by admins (/admin/help)
-- help_feedback           anonymous "Did that help?" votes
-- help_missed_searches    searches that found nothing, to show which answers are missing
--                         (free text typed by visitors: capped at 200 characters, deleted after 90 days)
-- help_contact_requests   "Talk to a person" messages, written only by the /api/help/contact route
--                         (service role), which also emails support@garix.ie; kept 12 months
-- The initial articles come from docs/support/faq.md (appended at the end of this file).
-- ============================================================

create table help_articles (
  id            uuid primary key default gen_random_uuid(),
  ref           text not null unique,              -- e.g. '2.4', stable id for links and feedback
  section_order int  not null,
  section_title text not null,
  sort_order    int  not null default 0,
  question      text not null check (char_length(question) between 3 and 200),
  answer        text not null check (char_length(answer) between 3 and 4000),
  link_href     text check (link_href is null or link_href ~ '^(/|https://)'),
  keywords      text not null default '',
  published     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index help_articles_order_idx on help_articles (section_order, sort_order);

create trigger trg_help_articles_updated before update on help_articles
  for each row execute function set_updated_at();

create table help_feedback (
  id          uuid primary key default gen_random_uuid(),
  article_id  uuid not null references help_articles (id) on delete cascade,
  helpful     boolean not null,
  created_at  timestamptz not null default now()
);
create index help_feedback_article_idx on help_feedback (article_id);

create table help_missed_searches (
  id          uuid primary key default gen_random_uuid(),
  query       text not null check (char_length(query) between 2 and 200),
  created_at  timestamptz not null default now()
);
create index help_missed_searches_created_idx on help_missed_searches (created_at desc);

create table help_contact_requests (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  message     text not null,
  page        text,
  context     jsonb not null default '{}',
  user_id     uuid references auth.users (id) on delete set null,
  ip_hash     text,                                 -- for rate limiting only
  email_sent  boolean not null default false,
  handled     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index help_contact_requests_created_idx on help_contact_requests (created_at desc);
create index help_contact_requests_ip_idx on help_contact_requests (ip_hash, created_at desc);

alter table help_articles enable row level security;
alter table help_feedback enable row level security;
alter table help_missed_searches enable row level security;
alter table help_contact_requests enable row level security;

create policy "anyone reads published help" on help_articles for select
  using (published or is_admin());
create policy "admin manages help" on help_articles for all
  using (is_admin()) with check (is_admin());

create policy "anyone votes on help" on help_feedback for insert to anon, authenticated
  with check (true);
create policy "admin reads help feedback" on help_feedback for select using (is_admin());

create policy "anyone logs a missed search" on help_missed_searches for insert to anon, authenticated
  with check (true);
create policy "admin reads missed searches" on help_missed_searches for select using (is_admin());
create policy "admin clears missed searches" on help_missed_searches for delete using (is_admin());

create policy "admin reads contact requests" on help_contact_requests for select using (is_admin());
create policy "admin updates contact requests" on help_contact_requests for update using (is_admin()) with check (is_admin());

-- Clients only insert votes and missed searches, and read articles.
revoke all on help_feedback, help_missed_searches, help_contact_requests from anon;
grant insert (article_id, helpful) on help_feedback to anon;
grant insert (query) on help_missed_searches to anon;
revoke all on help_feedback, help_missed_searches from authenticated;
grant insert (article_id, helpful) on help_feedback to authenticated;
grant insert (query) on help_missed_searches to authenticated;
grant select on help_feedback, help_missed_searches to authenticated;
grant delete on help_missed_searches to authenticated;
revoke insert, delete on help_contact_requests from authenticated;

-- Retention.
create or replace function purge_help_data()
returns void language sql security definer set search_path = public as $$
  delete from help_missed_searches where created_at < now() - interval '90 days';
  delete from help_contact_requests where created_at < now() - interval '12 months';
$$;
revoke execute on function purge_help_data() from public, anon, authenticated;

do $$
begin
  perform cron.schedule('purge-help-data-daily', '15 4 * * *', 'select public.purge_help_data()');
exception when others then
  raise notice 'pg_cron unavailable, help data purge not scheduled: %', sqlerrm;
end $$;

-- ---------------------------------------------------------------- initial articles
insert into help_articles (ref, section_order, section_title, sort_order, question, answer, link_href, keywords) values
('1.1', 1, 'About Garix', 1, 'What is Garix?', 'Garix is an Irish website and app that connects car owners with verified local garages. You describe what''s wrong with your car, garages near you send itemised quotes, and you compare them side by side and choose. You can also keep your car''s service history and get reminders for your NCT, motor tax, insurance and service.', '/', 'what do you do, how does it work, what is this site, about'),
('1.2', 1, 'About Garix', 2, 'Who runs Garix?', 'Garix is run by TeOra Technologies Limited, an Irish company (CRO 828001) based in Drogheda, Co. Louth. You can contact us at support@garix.ie.', null, 'company, owner, who are you, contact details, address'),
('1.3', 1, 'About Garix', 3, 'Where does Garix work?', 'Garix works across Ireland. When you post a request, it goes to verified garages within range of the town and county you give.', null, 'area, location, Northern Ireland, UK, which counties, near me'),
('1.4', 1, 'About Garix', 4, 'Is Garix free?', 'Yes, for car owners. Posting requests, getting and comparing quotes, messaging garages, service history and reminders are all free, for up to 3 vehicles. You pay the garage directly for the repair — you never pay Garix. Businesses with more vehicles can use Garix for Business (€5 per vehicle a month).', '/for-business', 'cost, price, fee, charge, subscription, how much'),
('1.5', 1, 'About Garix', 5, 'How does Garix make money?', 'Garages pay a small fee to send a quote, using credits (1 credit = €1), or subscribe to Garix Pro. Businesses pay for Garix for Business. Car owners pay nothing to Garix.', null, 'business model, commission, who pays, hidden fees'),
('1.6', 1, 'About Garix', 6, 'How are garages checked?', 'Every garage is checked by our team before it can quote. We verify the business details it gives us — for example the company name and number on the CRO register, VAT number, address and contact details. Garages can also show certifications on their profile. Reviews come only from customers who completed a job through Garix.', null, 'verified, trusted, safe, vetted, approved, legit, background check'),
('1.7', 1, 'About Garix', 7, 'Is there a Garix app?', 'Yes. Garix is on the App Store (iPhone) and Google Play (Android). Sign in with the same account you use on garix.ie and everything is there: your vehicles, requests, quotes and messages.', null, 'iphone, android, mobile, download, play store, app store'),
('2.1', 2, 'Getting quotes', 1, 'How do I get quotes for a repair?', 'Create a free account, then tap **Get quotes for a repair**. Choose your vehicle, pick the type of repair, describe the problem (photos help), say how urgent it is, and give your town and county. When you post it, verified garages nearby are notified and can send you quotes.', '/dashboard/requests/new', 'post a request, get a quote, book a repair, find a mechanic, how to start'),
('2.2', 2, 'Getting quotes', 2, 'Do I need an account?', 'You can look at garages and their reviews without an account. To post a request and receive quotes you need a free account — it takes a minute, and we send a code to your email instead of using a password.', '/auth/register', 'sign up, register, login, without account, guest'),
('2.3', 2, 'Getting quotes', 3, 'What should I put in my request?', 'Describe what you notice: the sound, smell or warning light, when it happens (cold mornings, braking, at speed), when it started and anything already tried. Add up to 5 photos or short videos. The clearer the request, the more accurate the quotes.', null, 'what to write, description, tips, details, title'),
('2.4', 2, 'Getting quotes', 4, 'Can I add photos or videos?', 'Yes, up to 5 files, each under 10 MB. On garix.ie you can add photos and videos; in the app you can add photos. A photo of a warning light or the damage helps garages quote accurately.', null, 'upload, attach, picture, image, video, file size'),
('2.5', 2, 'Getting quotes', 5, 'Who can see my request?', 'Only verified garages in range see it, so they can quote. They see the description, the type of repair, your vehicle (make, model and year), your town and county, and any photos. They don''t see your name, address, email or phone number. A garage only gets your details if you message them or go ahead with the job.', '/legal/privacy', 'privacy, personal details, phone number, address, who sees, anonymous'),
('2.6', 2, 'Getting quotes', 6, 'How quickly will I get quotes?', 'That depends on the job and how many garages are near you. You''ll get a notification (and an email, unless you turn it off) as each quote arrives. Requests stay open for quotes for 14 days — the closing date is shown on your request.', null, 'how long, when, waiting, no quotes yet, response time'),
('2.7', 2, 'Getting quotes', 7, 'How many quotes will I get?', 'There''s no fixed number. Any verified garage in range that does that type of work can send you a quote.', null, 'number of quotes, more quotes, only one quote'),
('2.8', 2, 'Getting quotes', 8, 'How do I compare quotes?', 'Quotes appear side by side on your request. Each shows the garage''s rating and reviews, labour and parts priced separately with VAT, the total including VAT, when they can start, how long it should take and any warranty. We label the **Cheapest**, **Fastest** and **Best value** quotes to help you choose.', null, 'compare, which quote, best quote, side by side'),
('2.9', 2, 'Getting quotes', 9, 'What is a "Priority quote"?', 'A garage can pay extra to have its quote shown first. These quotes are always labelled **Priority quote** so you know. It doesn''t change the price you pay, and apart from this, garages can''t pay to rank higher.', null, 'sponsored, promoted, advert, paid placement, top quote'),
('2.10', 2, 'Getting quotes', 10, 'Why is VAT shown separately?', 'In Ireland, parts and labour have different VAT rates: 23% on parts and 13.5% on labour. Garix shows each separately, so you can compare quotes fairly and see exactly what you''re paying for.', null, 'VAT, tax, price breakdown, 23%, 13.5%, includes VAT'),
('2.11', 2, 'Getting quotes', 11, 'Is the quoted price final?', 'A quote is the garage''s offer based on what you described. Before work starts, confirm the final scope and price directly with the garage — especially if they find something else once they see the car — and get an invoice from them.', null, 'final price, extra charges, price changed, guarantee price'),
('2.12', 2, 'Getting quotes', 12, 'How do I accept a quote?', 'Open your request, choose the quote you want and tap **Accept this quote**. The garage is told straight away, and the other quotes are closed. Then message the garage to arrange a time.', null, 'accept, choose garage, book, go ahead, confirm'),
('2.13', 2, 'Getting quotes', 13, 'Can I change or cancel my request?', 'You can edit your request until the first garage quotes on it. You can cancel it any time before you accept a quote: if no one has quoted, it''s deleted with its photos; if garages have quoted, it''s cancelled, they''re told, and their quotes are closed.', null, 'edit, change, delete, cancel, withdraw, mistake'),
('2.14', 2, 'Getting quotes', 14, 'Can a garage collect my car?', 'When you post a request you can say you need collection. Garages that offer collection are marked on their profile. Agree the details and any charge with the garage.', null, 'pick up, collection, drop off, tow, courtesy car'),
('2.15', 2, 'Getting quotes', 15, 'What happens after 14 days?', 'If you haven''t accepted a quote within 14 days, your request closes and any quotes on it expire. We''ll let you know. If you still need the work done, just post the request again.', null, 'expired, closed, request ended, too late, reopen, extend'),
('2.16', 2, 'Getting quotes', 16, 'Should I give a budget?', 'It''s optional. A budget helps garages understand what you expect to spend, but it doesn''t limit the quotes you receive.', null, 'budget, how much will it cost, price range'),
('3.1', 3, 'During and after the job', 1, 'How do I message a garage?', 'Open your request and tap **Message garage** on the garage''s quote. You can ask questions before you choose, and arrange the details once you''ve accepted. You can send text, photos and documents (PDF or Word, up to 10 MB). You''ll get a notification when the garage replies.', null, 'contact garage, chat, ask a question, phone number, call the garage'),
('3.2', 3, 'During and after the job', 2, 'How do I pay for the repair?', 'You pay the garage directly, in whatever way they accept — card, cash or bank transfer. Garix never takes payment for repairs and never asks for your card details. Ask the garage for an invoice and keep it for your records and any warranty.', null, 'pay, payment, card, cash, deposit, invoice, receipt'),
('3.3', 3, 'During and after the job', 3, 'What if the garage finds more work once they see the car?', 'The garage should tell you and agree any extra work and price with you before doing it. You don''t have to agree to work you didn''t ask for. If you''re unsure, ask them to explain in a message so you have it in writing.', null, 'extra work, price went up, additional parts, more expensive, upsell'),
('3.4', 3, 'During and after the job', 4, 'How do I mark the job as complete?', 'When the garage has finished, open your request and tap **Mark job complete**. This closes the job and lets you leave a review.', null, 'finished, done, complete, close job, job over'),
('3.5', 3, 'During and after the job', 5, 'How do I leave a review?', 'After you mark the job complete, you can rate the garage from 1 to 5 stars for quality, communication, price, speed and overall, add a few words, and attach up to 3 photos. Please keep it honest and about the job.', null, 'review, rate, feedback, stars, recommend'),
('3.6', 3, 'During and after the job', 6, 'Can anyone leave a review?', 'No. Only a customer who completed a job through Garix can review that garage, and only for that job. That''s why you can trust the reviews you see. Garages on Garix Pro can post one public reply to each review.', null, 'fake reviews, real reviews, verified review, trust ratings'),
('3.7', 3, 'During and after the job', 7, 'Can a garage remove a bad review?', 'No. Garages can''t remove or change reviews. We only remove a review if it breaks our Reviews policy or the law — for example if it''s abusive, fake or not about the job. Honest negative reviews stay up.', null, 'delete review, negative review, unfair review, garage asked me to remove'),
('3.8', 3, 'During and after the job', 8, 'How do I report a review or a garage?', 'Tap **Report** under the review, or **Report this garage** at the bottom of the garage''s page. Choose what''s wrong, tell us a little more and send it. You''ll get a confirmation, and we''ll let you know what we decide. If you''re not signed in, you can email notice@garix.ie instead.', null, 'report, complain, abuse, inappropriate, scam, fraud, fake garage'),
('3.9', 3, 'During and after the job', 9, 'Something went wrong with the work. What can I do?', 'First, contact the garage — most problems are sorted out quickly that way. Your agreement for the work is with the garage, and you have rights under the Consumer Rights Act 2022, including that the work is done with reasonable skill and care. If you can''t resolve it, contact us and we''ll help where we can. You can also use the Small Claims Procedure or contact the CCPC.', null, 'problem, bad repair, complaint, refund, dispute, unhappy, not fixed, warranty claim'),
('3.10', 3, 'During and after the job', 10, 'Does Garix guarantee the work?', 'No. The garage that does the work is responsible for it, including any warranty it offers. Garix checks garages before they can quote and shows real reviews, but we''re not part of the agreement between you and the garage.', null, 'guarantee, warranty, responsible, liability, insurance'),
('4.1', 4, 'Vehicles and reminders', 1, 'How do I add my car?', 'Go to **Vehicles** and tap **Add a vehicle**. Enter the registration, make, model and year — and ideally the date of first registration, which is on your vehicle registration certificate. A personal account can hold up to 3 vehicles.', '/dashboard/vehicles', 'add car, register vehicle, new car, my car, garage my car'),
('4.2', 4, 'Vehicles and reminders', 2, 'Why does Garix ask for the date of first registration?', 'Your NCT due dates are based on the anniversary of the date your car was first registered. With that date we can work out exact NCT dates and send reminders on time. It''s on your vehicle registration certificate (logbook).', null, 'first registration, logbook, registration certificate, why date'),
('4.3', 4, 'Vehicles and reminders', 3, 'Can I add more than 3 vehicles?', 'Personal accounts can hold up to 3 vehicles. If you look after more — for a business or a fleet — Garix for Business has no limit and costs €5 per vehicle a month.', '/for-business', 'more cars, limit, fleet, company cars, several vehicles'),
('4.4', 4, 'Vehicles and reminders', 4, 'Can I add a photo of my car?', 'Yes. Open the vehicle and tap **Add a photo**. Photos are private to your account.', null, 'picture, photo, image of car'),
('4.5', 4, 'Vehicles and reminders', 5, 'What reminders can Garix send?', 'Garix can remind you about your NCT, motor tax, insurance and service. Add the dates once and we''ll remind you before each one runs out, on the last day, and every Monday morning after it runs out until you tell us it''s renewed.', '/dashboard/vehicles', 'reminders, alerts, notifications, renewal, due date, don''t forget'),
('4.6', 4, 'Vehicles and reminders', 6, 'When are reminders sent?', 'All reminders are sent at 9am, in the app and by email:
- **NCT:** 30 and 7 days before it expires — and 120 days before if your car turns 10 when it runs out (see 4.8).
- **Motor tax:** 14 and 7 days before.
- **Insurance:** 30 and 7 days before.
- **Service:** 14 and 7 days before it''s due.

Then on the last day, the day after, and every Monday until you add the renewal.', null, 'when, how many reminders, how often, timing'),
('4.7', 4, 'Vehicles and reminders', 7, 'How do I stop the reminders after I''ve renewed?', 'Open the vehicle, find the reminder and tap **Add renewal** (or **Serviced** for a service). Enter the new dates and the reminders for the old one stop straight away; we''ll remind you again before the new one runs out.', null, 'stop reminders, renewed, already paid, turn off, too many reminders'),
('4.8', 4, 'Vehicles and reminders', 8, 'How does the NCT work?', 'Cars are first tested at 4 years old, then every 2 years until they''re 10, and every year after that. Cars aged 30–39 not used commercially go back to every 2 years, and cars 40 and older don''t need an NCT. You can test up to 90 days early without losing any time on your certificate. If your car turns 10 when its NCT runs out and it passes more than 90 days early, it gets a 2-year certificate one last time.', 'https://www.ncts.ie', 'NCT, test, when is my NCT, how often, 10 year old car, early test'),
('4.9', 4, 'Vehicles and reminders', 9, 'How do I add my motor tax or insurance?', 'Add a reminder and choose **Motor tax** (pick 3, 6 or 12 months and the expiry date) or **Insurance** (the policy length and its start and end dates). Garix only stores the dates, to remind you — it doesn''t renew anything for you.', null, 'road tax, motor tax, insurance, renew tax, renew insurance'),
('4.10', 4, 'Vehicles and reminders', 10, 'Can I keep my car''s service history on Garix?', 'Yes. Add each service or repair to the vehicle''s history — date, mileage, what was done, the garage and the cost. Garages on Garix Pro that you''ve used can also add the work they did. The history stays with the car if you transfer it to a new owner on Garix.', null, 'service history, records, logbook, maintenance record, past repairs'),
('4.11', 4, 'Vehicles and reminders', 11, 'I sold my car. How do I transfer it?', 'Open the vehicle, go to **Change of ownership** and choose **Transfer to a new owner** (on garix.ie, **Offer transfer**), then enter the new owner''s email. They need a Garix account with that email, and they have to accept. When they do, the car and its full service history move to their account.', null, 'sold, transfer, new owner, sell car, give car, change owner'),
('4.12', 4, 'Vehicles and reminders', 12, 'How do I remove a vehicle?', 'Open the vehicle and tap **Remove vehicle**. This also deletes its service history and reminders, so if you''ve sold it to another Garix user, transfer it instead to keep the history with the car.', null, 'delete car, remove vehicle, scrapped, no longer own'),
('5.1', 5, 'Garix for Business (fleets)', 1, 'What is Garix for Business?', 'Garix for Business is for companies that look after several vehicles. It works like a personal account — requests, quotes, service history and reminders — but with no limit on the number of vehicles.', '/for-business', 'fleet, company, business account, commercial vehicles, vans'),
('5.2', 5, 'Garix for Business (fleets)', 2, 'How much does Garix for Business cost?', '€5 per vehicle per month, for the vehicles on your account (minimum one). When you add or remove a vehicle, the charge is adjusted automatically. No VAT is charged at the moment, as TeOra Technologies Limited isn''t VAT-registered.', null, 'price, fleet price, per vehicle, monthly cost, invoice'),
('5.3', 5, 'Garix for Business (fleets)', 3, 'How do I sign up for Garix for Business?', 'Choose **Business (fleet)** when you create your account, then set up billing on garix.ie. You pay by card through Stripe, monthly, and you can see your invoices on the billing page.', '/for-business', 'sign up business, start fleet, upgrade to business, billing'),
('5.4', 5, 'Garix for Business (fleets)', 4, 'Can I cancel Garix for Business?', 'Yes, any time, from the billing page on garix.ie. Your vehicles stay on your account, but you can''t add more than 3 until you subscribe again.', null, 'cancel, stop subscription, end business plan'),
('6.1', 6, 'Garages: joining Garix', 1, 'How do I register my garage?', 'It''s free. On garix.ie, go to **For garages** and register; in the app, choose **Garage** when you create your account (or **Account → Register a garage**). Add your business details, address, the services you offer and how far you''ll travel. You can add opening hours, photos and certifications on garix.ie.', '/garages/register', 'join, sign up garage, list my garage, become a partner, mechanic sign up'),
('6.2', 6, 'Garages: joining Garix', 2, 'Does it cost anything to join?', 'No. Registering and having a profile is free, on the Basic plan. You only pay when you send a quote (using credits), or if you choose Garix Pro.', null, 'joining fee, free for garages, listing fee, cost to join'),
('6.3', 6, 'Garages: joining Garix', 3, 'What do you check before a garage can quote?', 'We verify your business, as online marketplaces must under EU law: your business registration (CRO or registered business name), VAT number if you''re registered, address and contact details, and the identity of the person registering. You also need suitable insurance: public liability, employer''s liability if you have employees, and motor trade insurance for the work you do.', null, 'verification, documents, requirements, insurance, approval, what do you need'),
('6.4', 6, 'Garages: joining Garix', 4, 'How long does verification take?', 'Usually within 3 working days of receiving everything we need. We''ll let you know as soon as your garage is approved, or if we need anything else.', null, 'how long, waiting for approval, pending verification, not approved yet'),
('6.5', 6, 'Garages: joining Garix', 5, 'When can I start quoting?', 'As soon as your garage is approved. Repair requests within your service area that match the services you offer appear in your **Request feed**, and you can quote on the ones you want.', null, 'start, get jobs, find customers, see requests'),
('6.6', 6, 'Garages: joining Garix', 6, 'Can I manage more than one garage?', 'Yes. Register each garage separately; you can switch between them in your dashboard. Each garage has its own profile, credits and plan.', null, 'multiple garages, branches, second location, two garages'),
('6.7', 6, 'Garages: joining Garix', 7, 'Can I transfer my garage listing to a new owner?', 'Yes, if you sell the business. Open your garage, choose **Offer transfer** and enter the new owner''s email; they need a Garix account and must accept. The listing, reviews and history move with it.', null, 'sell garage, new owner, transfer listing, change owner'),
('6.8', 6, 'Garages: joining Garix', 8, 'Why can''t I see the garage tools in the iPhone app?', 'On iPhone, the garage tools need a recent version of iOS and an App Store account in Ireland, because of Apple''s rules for buying credits. If they don''t appear, update your iPhone, or use garix.ie — everything is available there.', null, 'iphone, garage app, missing, can''t quote on iphone'),
('7.1', 7, 'Garages: credits and Garix Pro', 1, 'What are credits?', 'Credits are how garages on the Basic plan pay to send quotes. 1 credit = €1. You buy them in advance and they''re used each time you quote.', null, 'credits, wallet, balance, what is a credit'),
('7.2', 7, 'Garages: credits and Garix Pro', 2, 'How much does it cost to send a quote?', 'A standard quote uses 2 credits (€2). A **Priority quote**, shown first to the customer, uses 5 credits (€5). On the Basic plan you can send up to 3 quotes a day. On Garix Pro, quotes are free and unlimited.', null, 'quote cost, price per quote, priority, how many credits, daily limit'),
('7.3', 7, 'Garages: credits and Garix Pro', 3, 'How do I buy credits?', 'In your garage''s **Wallet** on garix.ie, choose a pack — €20, €50, €100 or €500 — and pay by card through Stripe. Credits are added straight away. You can also buy them in the Garix app, which opens the same secure checkout. Credits bought anywhere work everywhere.', '/dashboard/wallet', 'buy credits, top up, add credits, packs, pay'),
('7.4', 7, 'Garages: credits and Garix Pro', 4, 'Do credits expire?', 'Credits you buy don''t expire. Promotional or bonus credits may have their own expiry, which we''ll tell you when you get them.', null, 'expire, use by, validity, lose credits'),
('7.5', 7, 'Garages: credits and Garix Pro', 5, 'Can I get a refund on credits?', 'Credits are generally non-refundable once they''re in your wallet. If a quote fails because of a problem on our side, the credits go back automatically. Credits used on a quote aren''t refunded because the customer chose another garage or the request closed. If you think you''ve been charged by mistake, contact us.', null, 'refund, money back, wrong charge, charged twice, unused credits'),
('7.6', 7, 'Garages: credits and Garix Pro', 6, 'What happens if I run out of credits?', 'We''ll warn you when you have 10 credits or fewer. Without enough credits you can''t send a quote until you top up — or switch to Garix Pro.', null, 'low balance, no credits, can''t send quote, out of credits'),
('7.7', 7, 'Garages: credits and Garix Pro', 7, 'What is Garix Pro?', 'Garix Pro costs €49 a month per garage. Quotes are free and unlimited, with no daily limit, and you get the Pro tools: your customer list, replies to reviews, bookings, service records and reminders for your customers, and analytics.', '/dashboard/garages', 'pro, subscription, premium, unlimited quotes, upgrade'),
('7.8', 7, 'Garages: credits and Garix Pro', 8, 'How do I upgrade to Garix Pro?', 'Open your garage on garix.ie, go to **Plan & billing** and choose **Upgrade to Pro**, then pay by card through Stripe. You can also upgrade from the Garix app. It starts straight away and renews monthly.', null, 'subscribe, upgrade, how to get pro, start pro'),
('7.9', 7, 'Garages: credits and Garix Pro', 9, 'How do I cancel Garix Pro?', 'Any time, from your garage''s **Plan & billing** page on garix.ie. When it ends, your garage goes back to the Basic plan: quotes use credits again and the daily limit applies. Your Pro records stay available to export or delete for 30 days.', null, 'cancel pro, stop subscription, downgrade, end pro'),
('7.10', 7, 'Garages: credits and Garix Pro', 10, 'Is VAT charged on credits or Garix Pro?', 'No. TeOra Technologies Limited isn''t registered for VAT at the moment, so no VAT is added. You get a receipt from Stripe for each payment.', null, 'VAT, invoice, receipt, tax on credits'),
('8.1', 8, 'Garages: quoting and jobs', 1, 'Which requests will I see?', 'Your **Request feed** shows open requests within your service radius that match the services you offer. You only see them once your garage is verified. You''ll get a notification when a new request arrives.', null, 'request feed, no requests, see jobs, leads, radius, which jobs'),
('8.2', 8, 'Garages: quoting and jobs', 2, 'How do I send a quote?', 'Open a request in your feed and build your quote line by line: labour and parts, quantity and price before VAT. Garix adds the VAT (13.5% on labour, 23% on parts) and shows the total. Add how long it should take, when you can start, any warranty and a note for the customer, then tap **Send quote**.', null, 'quote, price a job, send quote, line items, how to quote'),
('8.3', 8, 'Garages: quoting and jobs', 3, 'How long is my quote valid?', 'Quotes are valid for 7 days from when you send them, and the customer can''t accept an expired quote. If the request itself closes (after 14 days without a choice), your quote expires with it.', null, 'valid, expiry, how long, quote expired'),
('8.4', 8, 'Garages: quoting and jobs', 4, 'Can I change or withdraw a quote after sending it?', 'Not at the moment — once a quote is sent, its price is fixed so customers can trust what they compare. If something''s wrong, message the customer to explain, and agree any changes with them directly before work starts.', null, 'edit quote, change price, withdraw, cancel quote, mistake in quote'),
('8.5', 8, 'Garages: quoting and jobs', 5, 'What happens when a customer accepts my quote?', 'You''ll get a notification straight away, and the job moves to **Jobs**. Message the customer to arrange a time and confirm the details. Once you''re in conversation, you can see their name and contact details.', null, 'accepted, won the job, next steps, contact customer, customer details'),
('8.6', 8, 'Garages: quoting and jobs', 6, 'What if the customer chooses another garage?', 'Your quote is marked as rejected in your quotes list. The credits used to send it aren''t refunded, because your quote was shown to the customer.', null, 'not chosen, rejected, lost the job, didn''t get the job'),
('8.7', 8, 'Garages: quoting and jobs', 7, 'How does the customer pay me?', 'The customer pays you directly, however you normally take payment. Garix never handles payment for repairs and takes no commission on the job. Give the customer a proper invoice.', null, 'payment, commission, get paid, invoice customer, fees on jobs'),
('8.8', 8, 'Garages: quoting and jobs', 8, 'How is a job completed?', 'When the work is done, the customer marks the job complete in Garix. They can then leave a review, which counts towards your rating.', null, 'complete job, finish job, close job, job done'),
('8.9', 8, 'Garages: quoting and jobs', 9, 'Can I reply to a review?', 'Yes, on Garix Pro — you can post one public reply to each review. Keep it polite and factual; replies follow the same rules as reviews. You can''t remove or change a customer''s review, but you can report it if you think it breaks our Reviews policy.', null, 'reply, respond, review response, bad review, answer review'),
('8.10', 8, 'Garages: quoting and jobs', 10, 'What are the Pro tools?', 'On Garix Pro you also get: **Customers** (everyone who accepted your quotes), **Bookings**, service **Records** you can add to your customers'' vehicles, **Reminders** you can send them (for example their next service), and **Analytics** about your quotes and jobs.', null, 'pro tools, bookings, customers list, analytics, reminders for customers, CRM'),
('9.1', 9, 'Account, privacy and security', 1, 'How do I log in? There''s no password.', 'Garix uses a one-time code instead of a password. Enter your email on the **Log in** page and we''ll email you a code; type it in and you''re signed in.', null, 'login, password, sign in, forgot password, code'),
('9.2', 9, 'Account, privacy and security', 2, 'I didn''t get my login code.', 'Check your spam or junk folder, and make sure you typed your email correctly. Codes can take a minute to arrive and expire after a while — if it''s been a few minutes, request a new one. If it still doesn''t arrive, contact us.', null, 'no code, code not received, email not arriving, code expired, can''t log in'),
('9.3', 9, 'Account, privacy and security', 3, 'How do I change my name or phone number?', 'Go to **Account** (on garix.ie or in the app) and edit your details.', null, 'change name, change phone, update details, edit profile'),
('9.4', 9, 'Account, privacy and security', 4, 'Can I change my email address?', 'Your email is how you log in, so you can''t change it yourself. Contact support@garix.ie from your current email and we''ll help.', null, 'change email, new email, wrong email, update email'),
('9.5', 9, 'Account, privacy and security', 5, 'How do I change my notifications?', 'In **Account → Notifications** you can choose how we contact you: in the app, by email and by text message.', null, 'notifications, emails, stop emails, sms, text messages, unsubscribe, too many emails'),
('9.6', 9, 'Account, privacy and security', 6, 'How do I delete my account?', 'Go to **Account** and choose **Delete account**, on garix.ie or in the app. It''s immediate and permanent: your profile, vehicles, history, requests, photos, messages and reviews are removed. You can''t delete your account while a job you accepted is in progress, during an open dispute, or while a Garix for Business subscription is active — finish or cancel those first.', '/legal/delete-account', 'delete account, close account, remove my data, leave Garix, deactivate'),
('9.7', 9, 'Account, privacy and security', 7, 'What data does Garix keep about me, and for how long?', 'We keep what''s needed to run your account, such as your details, vehicles, requests and messages, for as long as you have an account. When you delete it, we remove your data, except records the law requires us to keep — for example payment and tax records for 6 years. We never sell your data or use it for third-party advertising.', '/legal/privacy', 'data, GDPR, privacy, what do you store, sell my data, retention'),
('9.8', 9, 'Account, privacy and security', 8, 'How do I get a copy of my data?', 'Email privacy@garix.ie and ask for a copy of your data. You can also ask us to correct or delete it, or object to how we use it. We''ll reply within one month.', '/legal/privacy', 'download my data, subject access request, GDPR request, my information, data copy'),
('9.9', 9, 'Account, privacy and security', 9, 'Is Garix safe? Will you ever ask for my password or card?', 'Garix never asks for your card details or a password by message or email — we use login codes, and garages are paid directly. If someone asks you to pay outside the normal arrangement with your garage, or for a login code, don''t share it and report it to us.', null, 'scam, phishing, security, safe, fraud, suspicious message'),
('9.10', 9, 'Account, privacy and security', 10, 'Does Garix use cookies?', 'Only the cookies needed to run the site and keep you signed in. If we use analytics cookies, we ask first, and you can change your choice any time from **Cookie settings** at the bottom of the home page.', '/legal/privacy', 'cookies, tracking, analytics, consent'),
('10.1', 10, 'Help and complaints', 1, 'How do I contact a person?', 'Tap **Talk to a person** here in Help and send us your question, or email support@garix.ie. We''ll reply by email within 1 working day.', null, 'contact, human, support, help, phone, email, speak to someone, customer service'),
('10.2', 10, 'Help and complaints', 2, 'How do I complain about Garix?', 'Email support@garix.ie with what happened and what you''d like us to do. We aim to acknowledge complaints within 2 working days and to resolve them within 14 working days.', null, 'complaint, complain, unhappy with Garix, bad service, escalate'),
('10.3', 10, 'Help and complaints', 3, 'Garix removed my review or restricted my account. Can I appeal?', 'Yes. Email appeals@garix.ie with the decision you disagree with and why. A different person will look at it; we aim to decide within 14 working days. If you still disagree, you can refer it to a certified out-of-court dispute settlement body.', null, 'appeal, review removed, account suspended, banned, unfair decision'),
('10.4', 10, 'Help and complaints', 4, 'How do I report illegal content?', 'Use the **Report** button on the review or garage, or email notice@garix.ie with a link and why you think it''s illegal. We''ll act on it and let you know what we decide.', null, 'illegal, notice, takedown, unlawful, report content'),
('10.5', 10, 'Help and complaints', 5, 'I have a problem with a garage, not with Garix.', 'Start by talking to the garage — most problems are sorted that way. Your agreement for the repair is with them. If you can''t resolve it, contact us and we''ll help where we can; you can also use the Small Claims Procedure or contact the CCPC (ccpc.ie).', null, 'garage problem, dispute with garage, bad repair, overcharged'),
('10.6', 10, 'Help and complaints', 6, 'I have a data-protection concern.', 'Email privacy@garix.ie. If you''re not happy with our answer, you can complain to the Data Protection Commission (dataprotection.ie).', null, 'data protection, GDPR complaint, DPC, privacy concern'),
('10.7', 10, 'Help and complaints', 7, 'I''m having trouble using Garix because of a disability.', 'Tell us at accessibility@garix.ie what''s not working for you, or if you need information in another format. We''ll help, and use your feedback to improve.', null, 'accessibility, screen reader, disability, hard to use, large text');
