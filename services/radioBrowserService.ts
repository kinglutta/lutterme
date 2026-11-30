// Radio Browser is a free, keyless, community-maintained station directory.
// https://www.radio-browser.info/ — no API key or account is required.

const API_HOSTS = [
  'https://de1.api.radio-browser.info/json',
  'https://de2.api.radio-browser.info/json',
  'https://fi1.api.radio-browser.info/json',
  'https://nl1.api.radio-browser.info/json',
];

const CACHE_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 9000;

export interface RadioStation {
  id: string;
  name: string;
  streamUrl: string;
  logo: string;
  category: string;
  country: string;
  region: string;
  language: string;
  tags: string[];
  votes: number;
  clickCount: number;
  bitrate: number;
  codec: string;
  homepage?: string;
  lastCheckOk?: boolean;
  lastCheckTime?: string;
}

export interface RadioBrowserStation {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  country: string;
  countrycode: string;
  state: string;
  language: string;
  tags: string;
  votes: number;
  clickcount: number;
  bitrate: number;
  codec: string;
  lastcheckok?: number;
  lastchecktime?: string;
}

export interface NowPlaying {
  station: RadioStation;
  isPlaying: boolean;
  volume: number;
  startTime: Date;
}

export const GHANA_REGIONS = [
  { name: 'All Regions', code: '' },
  { name: 'Ahafo', code: 'Ahafo' },
  { name: 'Ashanti', code: 'Ashanti' },
  { name: 'Bono', code: 'Bono' },
  { name: 'Bono East', code: 'Bono East' },
  { name: 'Central', code: 'Central' },
  { name: 'Eastern', code: 'Eastern' },
  { name: 'Greater Accra', code: 'Greater Accra' },
  { name: 'North East', code: 'North East' },
  { name: 'Northern', code: 'Northern' },
  { name: 'Oti', code: 'Oti' },
  { name: 'Savannah', code: 'Savannah' },
  { name: 'Upper East', code: 'Upper East' },
  { name: 'Upper West', code: 'Upper West' },
  { name: 'Volta', code: 'Volta' },
  { name: 'Western', code: 'Western' },
  { name: 'Western North', code: 'Western North' },
  { name: 'Other / Unlisted', code: 'Other' },
];

const REGION_HINTS: Array<[string, string[]]> = [
  ['Greater Accra', ['greater accra', 'accra', 'tema', 'adabraka']],
  ['Ashanti', ['ashanti', 'kumasi']],
  ['Bono East', ['bono east', 'techiman']],
  ['Bono', ['bono', 'brong ahafo', 'sunyani', 'berekum', 'wenchi']],
  ['Ahafo', ['ahafo', 'goaso']],
  ['Central', ['central', 'cape coast', 'winneba']],
  ['Western North', ['western north', 'sefwi', 'bibiani']],
  ['Western', ['western', 'takoradi', 'sekondi', 'tarkwa']],
  ['Eastern', ['eastern', 'koforidua', 'akim', 'new abirem']],
  ['Northern', ['northern', 'tamale', 'savelugu']],
  ['Savannah', ['savannah', 'savanna', 'damongo', 'salaga']],
  ['North East', ['north east', 'northeast', 'bunkpurugu', 'walewale']],
  ['Upper East', ['upper east', 'bolgatanga', 'navrongo', 'bawku']],
  ['Upper West', ['upper west', 'upperwest', 'wa', 'lambussie']],
  ['Volta', ['volta', 'ho', 'keta']],
  ['Oti', ['oti', 'dambai']],
];

const normalizeText = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const normalizeGhanaRegion = (value?: string): string => {
  const text = normalizeText(value || '');
  if (!text) return 'Other';
  for (const [region, hints] of REGION_HINTS) {
    if (hints.some(hint => text.includes(hint))) return region;
  }
  return 'Other';
};

export const inferRadioCategory = (station: Pick<RadioBrowserStation, 'name' | 'tags'>): string => {
  const haystack = normalizeText(`${station.name} ${station.tags || ''}`);
  if (/news|talk|politic|current affairs|commentary/.test(haystack)) return 'News & Talk';
  if (/gospel|christian|church|preach|worship|islam|quran|religious/.test(haystack)) return 'Religious';
  if (/sport|football|soccer/.test(haystack)) return 'Sports';
  if (/campus|university|college|school/.test(haystack)) return 'Campus';
  if (/community/.test(haystack)) return 'Community';
  if (/music|afrobeats|highlife|hiplife|hiphop|rnb|jazz|entertainment|variety/.test(haystack)) return 'Music';
  return 'General';
};

const requestWithTimeout = async (url: string): Promise<Response> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
};

const radioBrowserRequest = async <T>(path: string): Promise<T> => {
  let lastError: unknown;
  for (const host of API_HOSTS) {
    try {
      const response = await requestWithTimeout(`${host}${path}`);
      if (!response.ok) throw new Error(`Radio Browser returned ${response.status}`);
      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Radio Browser is unavailable.');
};

const transformStation = (station: RadioBrowserStation): RadioStation => ({
  id: station.stationuuid,
  name: station.name?.trim() || 'Unnamed station',
  streamUrl: station.url_resolved || station.url,
  // Radio Browser favicons are often hot-linked, expired, or invalid. Local initials are cleaner.
  logo: '',
  category: inferRadioCategory(station),
  country: station.country || 'Ghana',
  region: normalizeGhanaRegion(station.state),
  language: station.language || 'Various',
  tags: station.tags?.split(',').map(tag => tag.trim()).filter(Boolean) || [],
  votes: Number(station.votes) || 0,
  clickCount: Number(station.clickcount) || 0,
  bitrate: Number(station.bitrate) || 0,
  codec: station.codec || '',
  homepage: station.homepage || undefined,
  lastCheckOk: typeof station.lastcheckok === 'number' ? station.lastcheckok === 1 : undefined,
  lastCheckTime: station.lastchecktime || undefined,
});

let cache: { fetchedAt: number; stations: RadioStation[] } | null = null;
let inFlight: Promise<RadioStation[]> | null = null;

const loadAllGhanaStations = async (force = false): Promise<RadioStation[]> => {
  const now = Date.now();
  if (!force && cache && now - cache.fetchedAt < CACHE_MS) return cache.stations;
  if (!force && inFlight) return inFlight;

  inFlight = radioBrowserRequest<RadioBrowserStation[]>(
    '/stations/bycountrycodeexact/GH?limit=1000&order=clickcount&reverse=true'
  )
    .then(data => {
      const seen = new Set<string>();
      const stations = data
        .filter(station => Boolean(station.url_resolved || station.url))
        .map(transformStation)
        .filter(station => {
          const key = normalizeText(station.name) + '|' + normalizeText(station.streamUrl);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      cache = { fetchedAt: Date.now(), stations };
      return stations;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
};

/** All Ghana stations currently listed by Radio Browser (cached for 15 minutes). */
export const fetchGhanaRadioStations = async (force = false): Promise<RadioStation[]> =>
  loadAllGhanaStations(force);

export const fetchStationsByRegion = async (region: string): Promise<RadioStation[]> => {
  const stations = await loadAllGhanaStations();
  if (!region) return stations;
  return stations.filter(station => station.region === region);
};

export const searchStations = async (query: string): Promise<RadioStation[]> => {
  const stations = await loadAllGhanaStations();
  const needle = normalizeText(query);
  if (!needle) return stations;
  return stations.filter(station =>
    normalizeText(`${station.name} ${station.category} ${station.region} ${station.language} ${station.tags.join(' ')}`).includes(needle)
  );
};

export const fetchTrendingStations = async (): Promise<RadioStation[]> => {
  const stations = await loadAllGhanaStations();
  return [...stations].sort((a, b) => b.clickCount - a.clickCount).slice(0, 12);
};

export const fetchTopVotedStations = async (): Promise<RadioStation[]> => {
  const stations = await loadAllGhanaStations();
  return [...stations].sort((a, b) => b.votes - a.votes).slice(0, 12);
};

export const fetchStationByName = async (name: string): Promise<RadioStation | null> => {
  const stations = await loadAllGhanaStations();
  const wanted = normalizeText(name);
  const direct = stations.find(station =>
    normalizeText(station.name) === wanted || normalizeText(station.name).includes(wanted)
  );
  return direct || null;
};

export const fetchCuratedStations = async (stationNames: string[]): Promise<RadioStation[]> => {
  const stations = await loadAllGhanaStations();
  const results: RadioStation[] = [];
  const used = new Set<string>();

  for (const name of stationNames) {
    const wanted = normalizeText(name);
    const match = stations.find(station => {
      const candidate = normalizeText(station.name);
      return !used.has(station.id) && (candidate === wanted || candidate.includes(wanted) || wanted.includes(candidate));
    });
    if (match) {
      results.push(match);
      used.add(match.id);
    }
  }

  return results;
};

export const incrementStationClicks = async (stationId: string): Promise<void> => {
  try {
    await radioBrowserRequest(`/url/${encodeURIComponent(stationId)}`);
  } catch {
    // Voting is best-effort; playback must never depend on it.
  }
};

export const clearRadioStationCache = (): void => {
  cache = null;
};
