import { Stack } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { useRealtimeInbox } from '@/lib/inbox';
import { usePushRegistration, usePushTapHandler } from '@/lib/push';
import { GarageProvider } from '@/lib/garage-context';
import { colors, fonts } from '@/lib/theme';

/** Garage-owner side of the app. Customers and fleets use the (app) group instead. */
export default function GarageLayout() {
  const { session } = useAuth();
  useRealtimeInbox(session?.user.id);
  usePushRegistration(session?.user.id);
  usePushTapHandler('garage');

  return (
    <GarageProvider>
      <Stack
        screenOptions={{
          headerTintColor: colors.navy,
          headerTitleStyle: { fontFamily: fonts.semibold },
          headerBackTitle: 'Back',
          contentStyle: { backgroundColor: colors.white },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="requests/[id]" options={{ title: 'Request' }} />
        <Stack.Screen name="messages/[id]" options={{ title: 'Messages' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="register" options={{ title: 'Register another garage' }} />
        <Stack.Screen name="counties" options={{ title: 'Counties you serve' }} />
        <Stack.Screen name="bookings" options={{ title: 'Bookings' }} />
        <Stack.Screen name="customers" options={{ title: 'Customers' }} />
      </Stack>
    </GarageProvider>
  );
}
