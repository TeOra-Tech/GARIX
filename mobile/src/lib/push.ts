// Phone push notifications. The server (notify-fanout) sends a push for every notification
// to each device registered in push_tokens; this module registers the device, opens the right
// screen when a notification is tapped, and unregisters on sign-out.
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import Constants from 'expo-constants';
import { supabase } from './supabase';
import { garageNotificationRoute, notificationRoute, type AppNotification } from './inbox';

// Show notifications that arrive while the app is open, as a banner.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let registeredToken: string | null = null;

async function getToken(askIfNeeded: boolean): Promise<string | null> {
  if (!Device.isDevice) return null; // simulators can't receive push
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Garix updates',
      importance: AndroidImportance.HIGH,
    });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted' && askIfNeeded) status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}

/** Registers this phone for the signed-in user (asks for permission the first time). */
export function usePushRegistration(userId: string | undefined) {
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      try {
        const token = await getToken(true);
        if (!token || cancelled) return;
        const { error } = await supabase.rpc('register_push_token', {
          p_token: token,
          p_platform: Platform.OS === 'ios' ? 'ios' : 'android',
        });
        if (!error) registeredToken = token;
      } catch {
        // Push is a convenience: the in-app inbox still has every notification.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);
}

/** Opens the right screen when a notification is tapped (including one that launched the app). */
export function usePushTapHandler(side: 'garage' | 'customer') {
  const handled = useRef<string | null>(null);
  useEffect(() => {
    function open(response: Notifications.NotificationResponse | null) {
      if (!response) return;
      const id = response.notification.request.identifier;
      if (handled.current === id) return;
      handled.current = id;
      const data = (response.notification.request.content.data ?? {}) as Record<string, unknown>;
      const n = { type: data.type, data } as unknown as AppNotification;
      const route = side === 'garage' ? garageNotificationRoute(n) : notificationRoute(n);
      router.push((route ?? (side === 'garage' ? '/garage/notifications' : '/notifications')) as never);
    }
    Notifications.getLastNotificationResponseAsync().then(open).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [side]);
}

/** Signs out, first removing this phone's push token so the next person doesn't get these alerts. */
export async function signOut() {
  try {
    const token = registeredToken ?? (await getToken(false));
    if (token) await supabase.from('push_tokens').delete().eq('token', token);
  } catch {
    // never block signing out
  }
  registeredToken = null;
  await supabase.auth.signOut();
}
