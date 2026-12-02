/**
 * Phase 9 push delivery: browser push subscription helpers for the native
 * and PWA surfaces.
 *
 * Push is optional: when the browser or the VAPID key is unavailable every helper
 * degrades gracefully, so breaking news alerts never break the reading flow.
 */

const VAPID_PUBLIC_KEY = (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined)?.trim() ?? '';

const isPushSupported = (): boolean =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const getPushPublicKey = (): string => VAPID_PUBLIC_KEY;

export const isPushConfigured = (): boolean => isPushSupported() && VAPID_PUBLIC_KEY.length > 0;

export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!isPushSupported()) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.requestPermission();
};

const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

let pushSubscription: PushSubscription | null = null;

export const getPushSubscription = (): PushSubscription | null => pushSubscription;

export const subscribeToPushNotifications = async (): Promise<PushSubscription | null> => {
  if (!isPushSupported()) return null;
  const permission = await requestNotificationPermission();
  if (permission !== 'granted') return null;
  try {
    const registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
    const subscription = await registration.pushManager.subscribe(
      VAPID_PUBLIC_KEY
        ? { userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }
        : { userVisibleOnly: true },
    );
    pushSubscription = subscription;
    return subscription;
  } catch (error) {
    console.warn('LUTTERME push subscription failed:', error);
    return null;
  }
};

interface PushManagerLike {
  subscribe: (options?: { userVisibleOnly?: boolean; applicationServerKey?: Uint8Array }) => Promise<PushSubscription>;
  unsubscribe?: () => Promise<PushSubscription | null>;
}

export const unsubscribeFromPushNotifications = async (): Promise<boolean> => {
  if (!pushSubscription) return true;
  try {
    const registration = await navigator.serviceWorker.ready;
    const pushManager = registration.pushManager as unknown as PushManagerLike;
    const nextSubscription = await pushManager.unsubscribe?.();
    pushSubscription = nextSubscription ?? null;
    return true;
  } catch (error) {
    console.warn('LUTTERME push unsubscription failed:', error);
    pushSubscription = null;
    return false;
  }
};

export interface PushNotificationPayload {
  title: string;
  body: string;
  url?: string;
}

/** Sends a push notification through the active subscription; returns false when unsupported. */
export const sendPushNotification = async (payload: PushNotificationPayload): Promise<boolean> => {
  if (!isPushSupported() || !pushSubscription) return false;
  try {
    const response = await fetch(pushSubscription.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: {
          title: payload.title,
          body: payload.body,
          url: payload.url,
        },
      }),
    });
    return response.ok;
  } catch (error) {
    console.warn('LUTTERME push notification failed:', error);
    return false;
  }
};
