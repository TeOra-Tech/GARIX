import { useState } from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import { useGarage } from '@/lib/garage-context';
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABEL,
  useBookings,
  useCreateBooking,
  useDeleteBooking,
  useProAccess,
  useUpdateBookingStatus,
  type Booking,
  type BookingStatus,
} from '@/lib/garage-pro';
import { isoDate } from '@/lib/vehicle-care';
import { Body, Button, Card, ErrorText, H1, H2, Loading, Muted, Pill, Screen, SelectField, TextField } from '@/components/ui';
import { DateField, TimeField } from '@/components/date-field';
import { ProUpsell } from '@/components/pro-upsell';
import { colors, fonts, space } from '@/lib/theme';

const DURATIONS = ['30', '60', '90', '120', '180', '240', '480'].map((m) => ({
  value: m,
  label: Number(m) < 60 ? `${m} minutes` : Number(m) % 60 ? `${Math.floor(Number(m) / 60)}h ${Number(m) % 60}m` : `${Number(m) / 60} hour${m === '60' ? '' : 's'}`,
}));
const STATUS_OPTIONS = BOOKING_STATUSES.map((s) => ({ value: s, label: BOOKING_STATUS_LABEL[s] }));
const STATUS_TONE: Record<BookingStatus, 'navy' | 'success' | 'warning' | 'danger' | 'muted'> = {
  scheduled: 'navy',
  confirmed: 'navy',
  completed: 'success',
  cancelled: 'muted',
  no_show: 'danger',
};

const EMPTY = { title: '', date: '', time: '', duration: '60', customerName: '', customerPhone: '', vehicleReg: '', notes: '' };

function when(iso: string) {
  return new Date(iso).toLocaleString('en-IE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function BookingCard({ garageId, b }: { garageId: string; b: Booking }) {
  const update = useUpdateBookingStatus(garageId);
  const del = useDeleteBooking(garageId);
  const status = b.status as BookingStatus;
  const overdue = new Date(b.scheduled_at) < new Date() && status === 'scheduled';

  function confirmDelete() {
    Alert.alert('Delete this booking?', `${b.title} — ${when(b.scheduled_at)}. This can’t be undone.`, [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => del.mutate(b.id) },
    ]);
  }

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Body style={{ fontFamily: fonts.semibold }}>{b.title}</Body>
          <Muted>{when(b.scheduled_at)} · {b.duration_minutes} min</Muted>
        </View>
        <Pill text={BOOKING_STATUS_LABEL[status] ?? b.status} tone={STATUS_TONE[status] ?? 'muted'} />
      </View>
      {(b.customer_name || b.vehicle_reg) && (
        <Body>{[b.customer_name, b.vehicle_reg].filter(Boolean).join(' · ')}</Body>
      )}
      {b.customer_phone && (
        <Text
          accessibilityRole="link"
          accessibilityLabel={`Call ${b.customer_name ?? 'customer'} on ${b.customer_phone}`}
          onPress={() => Linking.openURL(`tel:${b.customer_phone!.replace(/\s/g, '')}`)}
          style={{ fontFamily: fonts.medium, color: colors.navy, fontSize: 15 }}
        >
          {b.customer_phone}
        </Text>
      )}
      {b.notes && <Muted>{b.notes}</Muted>}
      {overdue && <Muted style={{ color: colors.warning }}>This time has passed — update the status.</Muted>}
      <SelectField
        label="Status"
        value={status}
        options={STATUS_OPTIONS}
        onChange={(s) => update.mutate({ id: b.id, status: s })}
      />
      {(update.isError || del.isError) && <ErrorText>Could not save that change. Try again.</ErrorText>}
      <Pressable accessibilityRole="button" onPress={confirmDelete} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}>
        <Text style={{ fontFamily: fonts.medium, color: colors.danger, fontSize: 15 }}>Delete booking</Text>
      </Pressable>
    </Card>
  );
}

function BookingsBody({ garageId }: { garageId: string }) {
  const bookings = useBookings(garageId);
  const create = useCreateBooking(garageId);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof EMPTY, v: string) => setF((s) => ({ ...s, [k]: v }));

  function submit() {
    if (!f.title.trim() || !f.date || !f.time) return setError('Add a title, a date and a time.');
    const scheduled = new Date(`${f.date}T${f.time}:00`);
    if (Number.isNaN(scheduled.getTime())) return setError('Choose a valid date and time.');
    setError(null);
    create.mutate(
      {
        title: f.title.trim(),
        scheduledAt: scheduled.toISOString(),
        durationMinutes: Number(f.duration) || 60,
        customerName: f.customerName.trim(),
        customerPhone: f.customerPhone.trim(),
        vehicleReg: f.vehicleReg.trim(),
        notes: f.notes.trim(),
      },
      {
        onSuccess: () => {
          setF(EMPTY);
          setOpen(false);
        },
      },
    );
  }

  const now = new Date();
  const list = bookings.data ?? [];
  const upcoming = list.filter((b) => new Date(b.scheduled_at) >= now && !['cancelled', 'completed'].includes(b.status));
  const rest = list.filter((b) => !upcoming.includes(b)).reverse();

  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Muted>{upcoming.length} upcoming</Muted>
        <Button title={open ? 'Close' : 'New booking'} variant={open ? 'secondary' : 'primary'} onPress={() => setOpen((o) => !o)} />
      </View>

      {open && (
        <Card>
          <H2>New booking</H2>
          <TextField label="Title" value={f.title} onChangeText={(v) => set('title', v)} placeholder="e.g. Full service" maxLength={120} />
          <DateField label="Date" value={f.date} onChange={(v) => set('date', v)} minimumDate={new Date(`${isoDate(new Date())}T00:00:00`)} />
          <TimeField label="Time" value={f.time} onChange={(v) => set('time', v)} />
          <SelectField label="Duration" value={f.duration} options={DURATIONS} onChange={(v) => set('duration', v)} />
          <TextField label="Vehicle reg (optional)" value={f.vehicleReg} onChangeText={(v) => set('vehicleReg', v)} autoCapitalize="characters" maxLength={12} />
          <TextField label="Customer name (optional)" value={f.customerName} onChangeText={(v) => set('customerName', v)} maxLength={120} />
          <TextField label="Customer phone (optional)" value={f.customerPhone} onChangeText={(v) => set('customerPhone', v)} keyboardType="phone-pad" maxLength={20} />
          <TextField label="Notes (optional)" value={f.notes} onChangeText={(v) => set('notes', v)} multiline maxLength={500} />
          {(error || create.isError) && <ErrorText>{error ?? 'Could not create the booking. Try again.'}</ErrorText>}
          <Button title={create.isPending ? 'Saving…' : 'Create booking'} onPress={submit} disabled={create.isPending} />
        </Card>
      )}

      {bookings.isPending && <Loading label="Loading bookings…" />}
      {bookings.isError && <ErrorText>Could not load bookings. Go back and try again.</ErrorText>}
      {bookings.isSuccess && list.length === 0 && !open && (
        <Card>
          <Muted>No bookings yet — tap New booking to schedule your first appointment.</Muted>
        </Card>
      )}

      {upcoming.length > 0 && <H2>Upcoming</H2>}
      {upcoming.map((b) => <BookingCard key={b.id} garageId={garageId} b={b} />)}
      {rest.length > 0 && <H2>Past and closed</H2>}
      {rest.map((b) => <BookingCard key={b.id} garageId={garageId} b={b} />)}
    </>
  );
}

/** Garix Pro: schedule and track appointments (same data as garix.ie → Bookings). */
export default function GarageBookings() {
  const { garage } = useGarage();
  const access = useProAccess(garage?.id);

  return (
    <Screen edges={['bottom']}>
      <View style={{ gap: 4 }}>
        <H1>Bookings</H1>
        <Muted>Schedule appointments and keep your day organised.</Muted>
      </View>
      {!garage || access.loading ? (
        <Loading />
      ) : access.gated ? (
        <ProUpsell garage={garage} feature="Booking management" body="Schedule appointments, track their status and keep your day organised — in the app and on garix.ie." />
      ) : (
        <BookingsBody garageId={garage.id} />
      )}
    </Screen>
  );
}
