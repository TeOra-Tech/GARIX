import { useState } from 'react';
import { signOut } from '@/lib/push';
import { Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGarage } from '@/lib/garage-context';
import { LEDGER_LABELS, isProSubscription, useCreditLedger, useGarageSubscription, usePlansEnabled, useWallet } from '@/lib/garage';
import { Body, Button, Card, H2, Loading, Muted, Pill, Screen } from '@/components/ui';
import { NotificationSettings } from '@/components/notification-settings';
import { DeleteAccountCard, HelpLinks, ProfileCard } from '@/components/account-sections';
import { VerifyPrompt } from '@/components/verify-prompt';
import { BuyButton } from '@/components/buy-button';
import { colors, fonts } from '@/lib/theme';

const STATUS_LABEL: Record<string, string> = {
  active: 'Active',
  pending_verification: 'Waiting for approval',
  pending_approval: 'Waiting for approval',
  suspended: 'Suspended',
  rejected: 'Not approved',
};

function ToolRow({ icon, title, hint, locked, onPress }: {
  icon: React.ComponentProps<typeof Ionicons>['name']; title: string; hint: string; locked: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}${locked ? ', Garix Pro feature' : ''}`}
      accessibilityHint={hint}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 }}
    >
      <Ionicons name={icon} size={24} color={colors.navy} />
      <View style={{ flex: 1 }}>
        <Body style={{ fontFamily: fonts.semibold }}>{title}</Body>
        <Muted style={{ fontSize: 13 }}>{hint}</Muted>
      </View>
      {locked && <Pill text="Pro" />}
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Muted>{label}</Muted>
      <Body style={{ fontFamily: fonts.semibold, flexShrink: 1, textAlign: 'right' }}>{value}</Body>
    </View>
  );
}

export default function GarageAccount() {
  const { garage, garages, selectGarage } = useGarage();
  const wallet = useWallet(garage?.id);
  const plansEnabled = usePlansEnabled().data ?? false;
  const sub = useGarageSubscription(garage?.id);
  const isPro = plansEnabled && isProSubscription(sub.data);
  const [showLedger, setShowLedger] = useState(false);
  const ledger = useCreditLedger(showLedger ? garage?.id : undefined);

  return (
    <Screen edges={[]}>
      {garage && !garage.verified_at && <VerifyPrompt garageId={garage.id} />}
      {garage && (
        <Card>
          <H2>{garage.name}</H2>
          {garage.verified_at ? <Pill text="✓ Verified garage" tone="success" /> : null}
          <Row label="Status" value={STATUS_LABEL[garage.status] ?? garage.status} />
          {plansEnabled && <Row label="Plan" value={isPro ? 'Garix Pro' : 'Basic'} />}
          {plansEnabled && !isPro && garage.status === 'active' && (
            <BuyButton garageId={garage.id} product="pro" title="Upgrade to Garix Pro" variant="secondary" />
          )}
          {garage.review_count > 0 && <Row label="Rating" value={`${Number(garage.avg_rating).toFixed(1)} from ${garage.review_count} reviews`} />}
          {garage.status === 'active' && (
            <Text accessibilityRole="link" onPress={() => Linking.openURL(`https://garix.ie/garages/${garage.slug}`)}
              style={{ fontFamily: fonts.medium, color: colors.navy, paddingVertical: 8, fontSize: 15 }}>
              View your public profile
            </Text>
          )}
          <Row label="Counties you serve" value={garage.service_counties.join(', ') || 'None yet'} />
          <Button title="Change counties" variant="secondary" onPress={() => router.push('/garage/counties')} />
          <Muted>Edit your services, opening hours and photos on garix.ie.</Muted>
        </Card>
      )}

      {garage && (
        <Card>
          <H2>{isPro || !plansEnabled ? 'Garage tools' : 'Pro tools'}</H2>
          <ToolRow icon="calendar-outline" title="Bookings" hint="Schedule and track appointments"
            locked={plansEnabled && !isPro} onPress={() => router.push('/garage/bookings')} />
          <ToolRow icon="people-outline" title="Customers" hint="Everyone who has accepted your quotes"
            locked={plansEnabled && !isPro} onPress={() => router.push('/garage/customers')} />
        </Card>
      )}

      <Card>
        <H2>Your garages</H2>
        {garages.length > 1 && <Muted>Tap a garage to work in it. Quotes, jobs, messages and credits follow the garage you choose.</Muted>}
        {garages.map((g) => {
          const current = g.id === garage?.id;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="button"
              accessibilityState={{ selected: current }}
              accessibilityLabel={`${g.name}, ${STATUS_LABEL[g.status] ?? g.status}${current ? ', current garage' : ''}`}
              disabled={current}
              onPress={() => {
                selectGarage(g.id);
                router.navigate('/garage');
              }}
              style={{ padding: 12, borderRadius: 12, borderWidth: current ? 2 : 1, borderColor: current ? colors.navy : colors.line, gap: 2 }}
            >
              <Body style={{ fontFamily: fonts.semibold }}>{g.name}</Body>
              <Muted style={{ fontSize: 13 }}>{STATUS_LABEL[g.status] ?? g.status}{current ? ' · Current' : ''}</Muted>
            </Pressable>
          );
        })}
        <Button title="Register another garage" variant="secondary" onPress={() => router.push('/garage/register')} />
      </Card>

      {garage && (
        <Card>
          <H2>Credits</H2>
          <Row label="Balance" value={`${wallet.data?.balance ?? 0} credits`} />
          <Muted>Your credits are shared between the Garix app and website.</Muted>
          {garage.status === 'active' && <BuyButton garageId={garage.id} product="credits" title="Buy credits" />}
          {!showLedger ? (
            <Button title="Show recent activity" variant="secondary" onPress={() => setShowLedger(true)} />
          ) : ledger.isPending ? (
            <Loading />
          ) : ledger.data?.length === 0 ? (
            <Muted>No activity yet.</Muted>
          ) : (
            ledger.data?.map((t) => (
              <View key={t.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 4 }}>
                <View style={{ flex: 1 }}>
                  <Body>{LEDGER_LABELS[t.type] ?? t.description ?? t.type}</Body>
                  <Muted style={{ fontSize: 12 }}>{new Date(t.created_at).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })}</Muted>
                </View>
                <Body style={{ fontFamily: fonts.semibold, color: t.amount > 0 ? colors.success : colors.charcoal }}>
                  {t.amount > 0 ? `+${t.amount}` : t.amount}
                </Body>
              </View>
            ))
          )}
        </Card>
      )}

      <ProfileCard />
      <NotificationSettings garage />
      <HelpLinks />
      <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
      <DeleteAccountCard jobsRoute="/garage/quotes" />
    </Screen>
  );
}
