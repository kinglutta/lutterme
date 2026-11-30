/**
 * Phase 9 native delivery: runtime detection for the native app shells.
 *
 * The same responsive web build powers the native wrappers (Capacitor/Cordova).
 * This helper exposes whether the app is running inside a native shell, which
 * platform it is targeting and which base URL the web assets should use there.
 * Detection never throws, so the web experience keeps working unchanged.
 */

export type NativePlatform = 'ios' | 'android' | 'web';

export interface NativeShellInfo {
  isNativeApp: boolean;
  platform: NativePlatform;
  /** Base URL the web app should use while running inside a native shell. */
  appBaseUrl: string;
}

interface CapacitorLike {
  isNative?: boolean;
  getPlatform?: () => string;
}

const capacitor = (window as unknown as { Capacitor?: CapacitorLike }).Capacitor;
const cordova = (window as unknown as { cordova?: unknown }).cordova;

const detectPlatform = (): NativePlatform => {
  const platformFromCapacitor = capacitor?.getPlatform?.();
  const isNativeApp = Boolean(capacitor?.isNative || cordova);
  if (platformFromCapacitor === 'ios' || platformFromCapacitor === 'android') {
    return platformFromCapacitor;
  }
  const userAgent = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(userAgent)) return 'ios';
  if (/android/.test(userAgent)) return 'android';
  return isNativeApp ? 'android' : 'web';
};

export const getNativeShellInfo = (): NativeShellInfo => {
  const platform = detectPlatform();
  const isNativeApp = platform !== 'web';
  // Capacitor/Cordova serve the bundle from a local server host inside the shell.
  const appBaseUrl = isNativeApp ? 'https://localhost' : window.location.origin;
  return { isNativeApp, platform, appBaseUrl };
};

export const isNativeAppRuntime = (): boolean => getNativeShellInfo().isNativeApp;

export const getAppBaseUrl = (): string => getNativeShellInfo().appBaseUrl;
