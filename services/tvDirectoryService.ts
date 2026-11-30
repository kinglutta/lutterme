import { CURATED_GHANA_TV, CuratedTVStation } from '../constants';

// Free, keyless TV discovery. YouTube embeds use public channel IDs; public HLS
// links come from the community-maintained IPTV-org Ghana playlist.
const IPTV_GHANA_URL = 'https://iptv-org.github.io/iptv/countries/gh.m3u';
const CACHE_MS = 30 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10000;

export type TVSource = 'official' | 'community';

export interface TVChannel {
  id: string;
  name: string;
  category: string;
  region: string;
  language: string;
  logo: string;
  source: TVSource;
  sourceName: string;
  streamUrl?: string;
  embedUrl?: string;
  officialUrl?: string;
  isFeatured: boolean;
  tags: string[];
}

export interface TVDirectory {
  channels: TVChannel[];
  communityAvailable: boolean;
  communityCount: number;
  officialCount: number;
  fetchedAt: number;
}

const cleanName = (value: string): string =>
  value
    .replace(/\([^)]*\b(?:p|fps|hd|sd)\b[^)]*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

const canonicalKey = (value: string): string =>
  value
    .toLowerCase()
    .replace(/\bghana\b/g, '')
    .replace(/\b tv\b/g, '')
    .replace(/tv\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .trim();

const cleanCategory = (value?: string): string => {
  const category = (value || '').trim();
  if (!category || category.toLowerCase() === 'undefined') return 'General';
  return category.charAt(0).toUpperCase() + category.slice(1);
};

const parseAttributes = (line: string): Record<string, string> => {
  const attrs: Record<string, string> = {};
  for (const match of line.matchAll(/([\w-]+)="([^"]*)"/g)) {
    attrs[match[1].toLowerCase()] = match[2];
  }
  return attrs;
};

/** Exported so the M3U parser can be tested independently of the network. */
export const parseM3UPlaylist = (text: string): TVChannel[] => {
  const lines = text.split(/\r?\n/);
  const channels: TVChannel[] = [];
  let pending: { attrs: Record<string, string>; name: string } | null = null;
  let referrer: string | undefined;

  const commit = (url: string) => {
    if (!pending || !/^https?:\/\//i.test(url)) {
      pending = null;
      referrer = undefined;
      return;
    }

    const { attrs, name } = pending;
    const finalName = cleanName(name);
    if (finalName) {
      channels.push({
        id: attrs['tvg-id'] || `iptv-${canonicalKey(finalName) || channels.length + 1}`,
        name: finalName,
        category: cleanCategory(attrs['group-title']),
        region: 'Ghana',
        language: 'Various',
        logo: attrs['tvg-logo'] || '',
        source: 'community',
        sourceName: 'IPTV-org public list',
        streamUrl: url,
        officialUrl: attrs['http-referrer'] || referrer || undefined,
        isFeatured: false,
        tags: [cleanCategory(attrs['group-title']), 'Public stream'],
      });
    }

    pending = null;
    referrer = undefined;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      const commaIndex = line.lastIndexOf(',');
      pending = {
        attrs: parseAttributes(line),
        name: commaIndex >= 0 ? line.slice(commaIndex + 1).trim() : '',
      };
      referrer = pending.attrs['http-referrer'];
      continue;
    }

    if (line.startsWith('#EXTVLCOPT:http-referrer=')) {
      referrer = line.split('=').slice(1).join('=').trim();
      continue;
    }

    if (line.startsWith('#')) continue;
    commit(line);
  }

  return channels;
};

const officialChannelToTV = (station: CuratedTVStation, order: number): TVChannel => ({
  id: station.id,
  name: station.name,
  category: cleanCategory(station.category),
  region: station.city || 'Ghana',
  language: station.language || 'Various',
  logo: station.logo,
  source: 'official',
  sourceName: 'Broadcaster YouTube',
  embedUrl: station.youtubeChannelId
    ? `https://www.youtube-nocookie.com/embed/live_stream?channel=${station.youtubeChannelId}&rel=0`
    : undefined,
  officialUrl: station.youtubeChannelId
    ? `https://www.youtube.com/channel/${station.youtubeChannelId}/live`
    : station.officialSite,
  isFeatured: Boolean(station.isFeatured),
  tags: [cleanCategory(station.category), 'Official channel', `order:${order}`],
});

const requestWithTimeout = async (url: string): Promise<string> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`IPTV directory returned ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
};

let cache: TVDirectory | null = null;
let inFlight: Promise<TVDirectory> | null = null;

const mergeChannels = (community: TVChannel[]): TVChannel[] => {
  const official = CURATED_GHANA_TV.map(officialChannelToTV);
  const merged = [...official];
  const indexByKey = new Map<string, number>();

  merged.forEach((channel, index) => {
    indexByKey.set(canonicalKey(channel.name), index);
  });

  for (const channel of community) {
    const key = canonicalKey(channel.name);
    const existingIndex = indexByKey.get(key);
    if (existingIndex !== undefined) {
      const existing = merged[existingIndex];
      merged[existingIndex] = {
        ...existing,
        streamUrl: existing.streamUrl || channel.streamUrl,
        officialUrl: existing.officialUrl || channel.officialUrl,
        tags: [...new Set([...existing.tags, 'Public stream'])],
      };
    } else if (key) {
      indexByKey.set(key, merged.length);
      merged.push(channel);
    }
  }

  return merged;
};

const loadDirectory = async (force = false): Promise<TVDirectory> => {
  const now = Date.now();
  if (!force && cache && now - cache.fetchedAt < CACHE_MS) return cache;
  if (!force && inFlight) return inFlight;

  inFlight = (async () => {
    let community: TVChannel[] = [];
    let communityAvailable = false;

    try {
      community = parseM3UPlaylist(await requestWithTimeout(IPTV_GHANA_URL));
      communityAvailable = true;
    } catch (error) {
      console.warn('Could not load the public IPTV directory:', error);
    }

    const directory: TVDirectory = {
      channels: mergeChannels(community),
      communityAvailable,
      communityCount: community.length,
      officialCount: CURATED_GHANA_TV.length,
      fetchedAt: Date.now(),
    };
    cache = directory;
    return directory;
  })().finally(() => {
    inFlight = null;
  });

  return inFlight;
};

export const fetchGhanaTVChannels = async (force = false): Promise<TVDirectory> =>
  loadDirectory(force);

export const clearTVDirectoryCache = (): void => {
  cache = null;
};
