/** Phase 10 production growth: paid subscription and advertising operations.
 *
 * Client-side operations layer that surfaces the subscription tiers and
 * advertising inventory a production LUTTERME deployment would offer. All
 * persistence is local-demo only (localStorage); no backend or email service
 * is configured, matching the existing contact/demo storage model.
 */

export type SubscriptionTier = 'free' | 'supporter' | 'premium';

export interface SubscriptionPlan {
  id: SubscriptionTier;
  label: string;
  priceGhs: number | null; // null = free
  priceUsd: number | null;
  billing: 'none' | 'monthly' | 'yearly';
  features: string[];
}

export interface AdSlot {
  id: string;
  label: string;
  position: 'header' | 'article' | 'sidebar' | 'footer';
  active: boolean;
}

export interface SponsorCampaign {
  id: string;
  sponsor: string;
  description: string;
  targetUrl: string;
  active: boolean;
  impressions: number;
}

export interface SubscriptionState {
  tier: SubscriptionTier;
  activeUntil: string | null;
  autoRenew: boolean;
}

export interface ReaderSupportMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  sentAt: string;
}

/** Subscription tiers offered to readers. */
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    label: 'Free',
    priceGhs: null,
    priceUsd: null,
    billing: 'none',
    features: [
      'Read Ghana and world news',
      'Save stories and bookmarks',
      'Community forums',
      'Live radio and TV',
    ],
  },
  {
    id: 'supporter',
    label: 'Supporter',
    priceGhs: 15,
    priceUsd: 1,
    billing: 'monthly',
    features: [
      'Everything in Free',
      'Ad-free reading across the app',
      'Offline saved stories',
      'Reader badge in community forums',
    ],
  },
  {
    id: 'premium',
    label: 'Premium',
    priceGhs: 40,
    priceUsd: 3,
    billing: 'monthly',
    features: [
      'Everything in Supporter',
      'Smart Brief AI summaries',
      'Read-aloud (text-to-speech)',
      'Priority support and corrections',
    ],
  },
];

/** Default ad inventory positions. */
export const AD_SLOTS: AdSlot[] = [
  { id: 'header-top', label: 'Header banner', position: 'header', active: true },
  { id: 'article-mid', label: 'In-article placement', position: 'article', active: true },
  { id: 'sidebar-sponsor', label: 'Sidebar sponsor', position: 'sidebar', active: true },
  { id: 'footer-credit', label: 'Footer credit line', position: 'footer', active: true },
];

/** Example sponsor campaigns (demo data, clearly labelled as operations metadata). */
export const SPONSOR_CAMPAIGNS: SponsorCampaign[] = [
  {
    id: 'camp-ghana-bank',
    sponsor: 'Ghana Commercial Bank',
    description: 'Banking for every Ghanaian',
    targetUrl: 'https://example.com/ghcb',
    active: true,
    impressions: 0,
  },
  {
    id: 'camp-mtn-ghana',
    sponsor: 'MTN Ghana',
    description: 'Stay connected',
    targetUrl: 'https://example.com/mtn',
    active: true,
    impressions: 0,
  },
];

const SUBSCRIPTION_STORAGE_KEY = 'lutterme_subscription';
const AD_IMPRESSIONS_STORAGE_KEY = 'lutterme_ad_impressions';

const defaultSubscription: SubscriptionState = {
  tier: 'free',
  activeUntil: null,
  autoRenew: false,
};

/** Reads the reader's current subscription tier (demo localStorage). */
export const getSubscription = (): SubscriptionState => {
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
    if (!raw) return defaultSubscription;
    const parsed = JSON.parse(raw) as Partial<SubscriptionState>;
    return { ...defaultSubscription, ...parsed };
  } catch {
    return defaultSubscription;
  }
};

/** Persists a subscription change (demo localStorage). */
export const setSubscription = (next: Partial<SubscriptionState>): SubscriptionState => {
  const current = getSubscription();
  const updated = { ...current, ...next };
  try {
    localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // localStorage unavailable — keep in-memory only for this session.
  }
  return updated;
};

/** Records an ad impression for a slot (demo localStorage counter). */
export const recordAdImpression = (slotId: string): number => {
  try {
    const raw = localStorage.getItem(AD_IMPRESSIONS_STORAGE_KEY);
    const counts = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const next = (counts[slotId] || 0) + 1;
    counts[slotId] = next;
    localStorage.setItem(AD_IMPRESSIONS_STORAGE_KEY, JSON.stringify(counts));
    return next;
  } catch {
    return 0;
  }
};

/** Reads all ad impression counters. */
export const getAdImpressions = (): Record<string, number> => {
  try {
    const raw = localStorage.getItem(AD_IMPRESSIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
};

/** Returns whether ads should be suppressed for the current reader tier. */
export const isAdFree = (tier?: SubscriptionTier): boolean => {
  const current = tier ? { tier } : getSubscription();
  return current.tier === 'supporter' || current.tier === 'premium';
};
