import { useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDate, isoDate } from '@/lib/vehicle-care';
import { Button, Field } from '@/components/ui';
import { colors, fonts, radius, space } from '@/lib/theme';

/** Date field: native dialog on Android, inline calendar in a sheet on iOS. Value is YYYY-MM-DD or ''. */
export function DateField({ label, value, onChange, error, optional, minimumDate, maximumDate }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
}) {
  const [open, setOpen] = useState(false);
  const current = value ? new Date(`${value}T12:00:00`) : new Date();

  function handle(event: DateTimePickerEvent, date?: Date) {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && date) onChange(isoDate(date));
  }

  return (
    <Field label={label} error={error}>
      <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${value ? formatDate(value) : 'not set'}`}
          accessibilityHint="Opens a date picker"
          onPress={() => setOpen(true)}
          style={{
            flex: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: space.md,
            borderWidth: 1, borderColor: error ? colors.danger : colors.line, borderRadius: radius.md,
          }}
        >
          <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: value ? colors.charcoal : colors.muted }}>
            {value ? formatDate(value) : 'Choose a date'}
          </Text>
        </Pressable>
        {optional && value ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label}`} onPress={() => onChange('')} style={{ padding: space.sm }}>
            <Text style={{ fontFamily: fonts.medium, color: colors.navy }}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      {open && Platform.OS === 'android' && (
        <DateTimePicker value={current} mode="date" onChange={handle} minimumDate={minimumDate} maximumDate={maximumDate} />
      )}
      {Platform.OS === 'ios' && (
        <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' }}>
            <SafeAreaView edges={['bottom']} style={{ backgroundColor: colors.white, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.lg }}>
              <DateTimePicker value={current} mode="date" display="inline" onChange={handle} minimumDate={minimumDate} maximumDate={maximumDate} accentColor={colors.navy} />
              <Button title="Done" onPress={() => { if (!value) onChange(isoDate(current)); setOpen(false); }} />
            </SafeAreaView>
          </View>
        </Modal>
      )}
    </Field>
  );
}

/** Time field (24-hour): native dialog on Android, spinner in a sheet on iOS. Value is HH:MM or ''. */
export function TimeField({ label, value, onChange, error }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = new Date();
  if (value) {
    const [h, m] = value.split(':').map(Number);
    current.setHours(h, m, 0, 0);
  } else {
    current.setHours(9, 0, 0, 0);
  }
  const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  function handle(event: DateTimePickerEvent, date?: Date) {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && date) onChange(hhmm(date));
  }

  return (
    <Field label={label} error={error}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || 'not set'}`}
        accessibilityHint="Opens a time picker"
        onPress={() => setOpen(true)}
        style={{
          minHeight: 48, justifyContent: 'center', paddingHorizontal: space.md,
          borderWidth: 1, borderColor: error ? colors.danger : colors.line, borderRadius: radius.md,
        }}
      >
        <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: value ? colors.charcoal : colors.muted }}>
          {value || 'Choose a time'}
        </Text>
      </Pressable>

      {open && Platform.OS === 'android' && (
        <DateTimePicker value={current} mode="time" is24Hour minuteInterval={5} onChange={handle} />
      )}
      {Platform.OS === 'ios' && (
        <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' }}>
            <SafeAreaView edges={['bottom']} style={{ backgroundColor: colors.white, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.lg }}>
              <DateTimePicker value={current} mode="time" display="spinner" is24Hour minuteInterval={5} locale="en-IE" onChange={handle} textColor={colors.charcoal} />
              <Button title="Done" onPress={() => { if (!value) onChange(hhmm(current)); setOpen(false); }} />
            </SafeAreaView>
          </View>
        </Modal>
      )}
    </Field>
  );
}
