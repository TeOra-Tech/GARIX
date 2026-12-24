import Link from 'next/link';

export const metadata = {
  title: 'Privacy policy',
  description: 'How Garix collects, uses, and protects your personal data under GDPR.',
};

const S = ({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) => (
  <section id={id} className="mt-10 scroll-mt-20">
    <h2 className="font-display text-2xl font-bold">{title}</h2>
    <div className="mt-3 space-y-3 text-paper/80">{children}</div>
  </section>
);

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <h1 className="font-display text-4xl font-bold">Privacy policy</h1>
      <p className="mt-3 text-sm text-paper/70">Last updated: December 2026 · Applies to garix.ie</p>

      <p className="mt-6 text-paper/80">
        Garix connects vehicle owners with mechanic garages across Ireland. This policy explains
        what personal data we collect, why, and the rights you have under the General Data
        Protection Regulation (GDPR). Our data is hosted in the EU (Ireland region).
      </p>

      <S title="What we collect">
        <p>
          <span className="font-medium text-paper">Account data</span> — your name, email address,
          mobile number, and address, collected when you register.
        </p>
        <p>
          <span className="font-medium text-paper">Vehicle and job data</span> — vehicles you add,
          repair requests you post (including photos and location), quotes, messages with garages,
          and reviews.
        </p>
        <p>
          <span className="font-medium text-paper">Garage business data</span> — for garage owners:
          business name, premises address, counties served, services, certifications, and credit
          transactions.
        </p>
        <p>
          <span className="font-medium text-paper">Garage verification data</span> — whether the
          garage is a company or a sole trader, its CRO number or business name, its VAT number if
          registered, proof of address, and a photo of the premises or work van. Sole traders also
          give proof of business name and a copy of their photo ID. Only the person who uploaded
          these documents and our administrators can open them. Customers see only a
          &ldquo;Verified garage&rdquo; badge. We do not collect insurance documents.
        </p>
        <p>
          <span className="font-medium text-paper">Device and security data</span> — a push token if
          you allow notifications in the Garix app, and the IP address and browser signals used to
          block bots when you sign in or sign up.
        </p>
        <p>
          <span className="font-medium text-paper">Payments</span> — credit purchases are processed
          by Stripe. We never see or store your card number; we keep a record of the transaction. If
          you start a purchase in the Garix app, we report it to Apple or Google as their store rules
          require (a purchase token, product, amount and date, not your name or contact details).
        </p>
      </S>

      <S title="Why we process it">
        <p>
          Legal obligation: checking who garages are, as EU law (the Digital Services Act) requires of
          online marketplaces.
        </p>
        <p>
          To run the marketplace (contract performance): showing your requests to garages
          that serve your county, delivering quotes, messages and notifications, processing credit
          purchases, and publishing verified reviews.
        </p>
        <p>
          With your consent: marketing emails (only if you opted in at registration — you can
          withdraw at any time) and optional SMS notifications you control in your{' '}
          <Link href="/dashboard/notifications" className="text-volt-bright hover:underline">
            notification preferences
          </Link>.
        </p>
        <p>
          Legitimate interest: fraud prevention (reviews come only from completed jobs), platform
          security, and audit logging of administrative actions.
        </p>
      </S>

      <S title="Who sees your data">
        <p>
          Garages see the repair requests you post (title, description, vehicle summary, town, and
          attachments) so they can quote. Your contact details are shared only through the
          in-platform messaging you initiate.
        </p>
        <p>
          Service providers acting for us: Supabase (EU hosting), Stripe (payments), Resend (email),
          Twilio (SMS), Google Maps / OpenStreetMap (location search), Expo, Apple and Google (phone
          notifications), and Cloudflare (bot check at sign-in). We do not sell personal data.
        </p>
      </S>

      <S title="How long we keep it">
        <p>
          For as long as your account is active. Financial records (credit transactions, payments)
          are retained as required by Irish tax law. When you request deletion, your account and
          personal data are erased; anonymised records required by law are kept. You can delete your
          account yourself at any time —{' '}
          <Link href="/legal/delete-account" className="text-volt-bright hover:underline">
            here&rsquo;s how
          </Link>
          .
        </p>
        <p>
          Garage verification data is kept while the garage is on Garix and for six months afterwards.
          The copy of a sole trader&rsquo;s photo ID is deleted as soon as we approve or reject the
          garage; we keep only a record that it was checked.
        </p>
      </S>

      <S title="Your rights">
        <p>
          You may access, correct, export, or erase your personal data, restrict or object to
          processing, and withdraw consent at any time. Email{' '}
          <a href="mailto:privacy@garix.ie" className="text-volt-bright hover:underline">
            privacy@garix.ie
          </a>{' '}
          and we will respond within one month. You may also lodge a complaint with the Data
          Protection Commission (dataprotection.ie).
        </p>
      </S>

      <S title="Cookies" id="cookies">
        <p>
          We use strictly necessary cookies for sign-in sessions and to remember your cookie choice.
          Analytics (Google Analytics) only runs if you accept it in the cookie banner, and is used in
          aggregate to improve the product. You can change your choice at any time with &ldquo;Cookie
          settings&rdquo; in the site footer; we ask again after six months.
        </p>
      </S>

      <p className="mt-10 text-sm text-paper/70">
        Questions? Contact{' '}
        <a href="mailto:privacy@garix.ie" className="text-volt-bright hover:underline">privacy@garix.ie</a>.
      </p>
    </main>
  );
}
