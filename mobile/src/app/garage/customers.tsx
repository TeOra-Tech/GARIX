import { Linking, Text, View } from 'react-native';
import { useGarage } from '@/lib/garage-context';
import { useGarageCustomers, useProAccess, type GarageCustomer } from '@/lib/garage-pro';
import { formatEur } from '@/shared/vat';
import { Body, Card, ErrorText, H1, Loading, Muted, Screen } from '@/components/ui';
import { ProUpsell } from '@/components/pro-upsell';
import { colors, fonts, space } from '@/lib/theme';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
      <Body style={{ fontFamily: fonts.semibold }}>{value}</Body>
    </View>
  );
}

function ContactLink({ label, text, url }: { label: string; text: string; url: string }) {
  return (
    <Text
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => Linking.openURL(url)}
      style={{ fontFamily: fonts.medium, color: colors.navy, fontSize: 15, paddingVertical: 4 }}
    >
      {text}
    </Text>
  );
}

function CustomerCard({ c }: { c: GarageCustomer }) {
  return (
    <Card>
      <Body style={{ fontFamily: fonts.semibold, fontSize: 17 }}>{c.full_name}</Body>
      <ContactLink label={`Email ${c.full_name}`} text={c.email} url={`mailto:${c.email}`} />
      {c.mobile_number && (
        <ContactLink label={`Call ${c.full_name}`} text={c.mobile_number} url={`tel:${c.mobile_number.replace(/\s/g, '')}`} />
      )}
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Stat label="Jobs done" value={`${c.jobs_completed} of ${c.jobs_total}`} />
        <Stat label="Total value" value={c.total_value != null ? formatEur(Number(c.total_value)) : '—'} />
        <Stat
          label="Last job"
          value={c.last_job_at ? new Date(c.last_job_at).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
        />
      </View>
    </Card>
  );
}

/** Garix Pro: everyone who has accepted a quote from this garage (same as garix.ie → Customers). */
export default function GarageCustomers() {
  const { garage } = useGarage();
  const access = useProAccess(garage?.id);
  const customers = useGarageCustomers(garage?.id, !access.loading && !access.gated);
  const list = customers.data ?? [];
  const totalValue = list.reduce((sum, c) => sum + Number(c.total_value ?? 0), 0);

  return (
    <Screen edges={['bottom']}>
      <View style={{ gap: 4 }}>
        <H1>Customers</H1>
        <Muted>Everyone who has accepted a quote from this garage.</Muted>
      </View>
      {!garage || access.loading ? (
        <Loading />
      ) : access.gated ? (
        <ProUpsell
          garage={garage}
          feature="The customer list"
          body="See everyone who has accepted a quote from your garage, with contact details, job counts and total value."
        />
      ) : customers.isPending ? (
        <Loading label="Loading customers…" />
      ) : customers.isError ? (
        <ErrorText>Could not load your customers. Go back and try again.</ErrorText>
      ) : list.length === 0 ? (
        <Card>
          <Muted>No customers yet — they appear here after your first accepted quote.</Muted>
        </Card>
      ) : (
        <>
          <Muted>
            {list.length} customer{list.length === 1 ? '' : 's'} · {formatEur(totalValue)} total value
          </Muted>
          {list.map((c) => <CustomerCard key={c.customer_id} c={c} />)}
        </>
      )}
    </Screen>
  );
}
