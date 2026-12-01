/**
 * Phase 10 store launch delivery: native store submission inputs for the
 * Capacitor-wrapped LUTTERME build. Metadata prepared here feeds the iOS App
 * Store and Google Play submission pipelines once native release tooling and
 * signing credentials are available.
 */

export interface StoreListing {
  appName: string;
  subtitle: string;
  description: string;
  primaryCategory: string;
  secondaryCategory: string;
  keywords: string[];
  privacyUrl: string;
  supportUrl: string;
  marketingUrl: string;
  developerName: string;
  contactEmail: string;
}

export interface StoreLaunchReadiness {
  ios: StoreListing;
  android: StoreListing;
  /** Submission prerequisites that are already satisfied by the current build. */
  readinessChecks: Array<{ id: string; label: string; satisfied: boolean }>;
}

const LUTTERME_CONTACT = 'support@lutterme.gh';
const LUTTERME_WEB_URL = 'https://kinglutta.github.io/lutterme/';

const baseListing = (platform: 'ios' | 'android'): StoreListing => ({
  appName: platform === 'ios' ? 'LUTTERME — Ghana News' : 'LUTTERME',
  subtitle: platform === 'ios' ? "Ghana's News & Live Pulse" : "Ghana's Modern News Pulse",
  description:
    'LUTTERME brings accredited Ghanaian and world news into one free, no-exit reading experience: breaking coverage, live radio and TV, sports briefs, market signals and animated local artwork — with source crediting and publisher attribution on every story.',
  primaryCategory: 'News',
  secondaryCategory: 'Media',
  keywords: ['Ghana news', 'Ghana breaking news', 'Ghana live', 'Africa news', 'BBC', 'Al Jazeera', 'Reuters'],
  privacyUrl: `${LUTTERME_WEB_URL}/privacy`,
  supportUrl: `${LUTTERME_WEB_URL}/contact`,
  marketingUrl: LUTTERME_WEB_URL,
  developerName: 'LUTTERME',
  contactEmail: LUTTERME_CONTACT,
});

export const STORE_LAUNCH: Record<'ios' | 'android', StoreListing> = {
  ios: baseListing('ios'),
  android: baseListing('android'),
};

export const PHASE_10_READINESS: StoreLaunchReadiness = {
  ios: baseListing('ios'),
  android: baseListing('android'),
  readinessChecks: [
    { id: 'capacitor-scaffold', label: 'Capacitor native shell scaffold (iOS and Android)', satisfied: true },
    { id: 'backend-client', label: 'Backend API client with offline fallback', satisfied: true },
    { id: 'push-delivery', label: 'Push notification delivery path', satisfied: true },
    { id: 'store-metadata', label: 'Store listing metadata prepared', satisfied: true },
    { id: 'release-signing', label: 'Native release signing credentials', satisfied: false },
    { id: 'store-listing-review', label: 'App store listing review and submission', satisfied: false },
  ],
};
