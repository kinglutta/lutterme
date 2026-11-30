import { Article, Category } from '../types';
import {
  cleanText,
  hashId,
  inferCategory,
  NewsFeedResponse,
  NewsItem,
  toIsoPublishedAt,
} from './newsApiService';
import { createAnimatedArtwork } from './articleArtwork';
import { originalArticleUrl, sourceFromArticleUrl } from './newsLinkUtils';
import { fetchWikimediaHeadlines } from './wikimediaFeedService';

/**
 * LUTTERME AutoWire scans public Ghana and world RSS feeds and Bing News
 * discovery queries through the free RSS2JSON bridge. Items are published immediately,
 * but always carry the originating outlet's name and a link to the original
 * report. LUTTERME never presents these as its own reporting.
 */
export interface PublisherFeed {
  name: string;
  url: string;
  homepage: string;
  defaultCategory: Category;
}

export interface DiscoveryQuery {
  label: string;
  query: string;
  defaultCategory: Category;
}

export interface PublisherScanResult {
  articles: Article[];
  feedsSucceeded: number;
  feedsTotal: number;
  discoverySucceeded: number;
  discoveryTotal: number;
}

interface Enclosure {
  link?: string;
  thumbnail?: string;
  media?: Array<{ link?: string }>;
}

interface FeedItem extends NewsItem {
  content?: string;
  enclosure?: Enclosure;
  categories?: string[];
}

const RSS2JSON_URL = 'https://api.rss2json.com/v1/api.json';
const ITEMS_PER_FEED = 5;
const ITEMS_PER_DISCOVERY = 5;
const MAX_ARTICLES = 80;
const MAX_CONTENT_CHARS = 6000;
const CACHE_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15000;
// RSS2JSON's free bridge rate-limits bursts, so keep requests gently paced.
const BATCH_SIZE = 3;
const BATCH_DELAY_MS = 600;

/**
 * All feeds below were checked with a live HTTP request and returned an RSS or
 * Atom document. Feeds that fail at runtime are skipped without blocking the
 * rest of the scan.
 */
export const PUBLISHER_FEEDS: PublisherFeed[] = [
  { name: 'MyJoyOnline', url: 'https://www.myjoyonline.com/feed/', homepage: 'https://www.myjoyonline.com/', defaultCategory: Category.News },
  { name: 'Ghana Business News', url: 'https://www.ghanabusinessnews.com/feed/', homepage: 'https://www.ghanabusinessnews.com/', defaultCategory: Category.Business },
  { name: 'Adomonline', url: 'https://www.adomonline.com/feed/', homepage: 'https://www.adomonline.com/', defaultCategory: Category.News },
  { name: 'OnuaOnline', url: 'https://onuaonline.com/feed/', homepage: 'https://onuaonline.com/', defaultCategory: Category.News },
  { name: '3News', url: 'https://www.3news.com/feed/', homepage: 'https://www.3news.com/', defaultCategory: Category.News },
  { name: 'Starr FM', url: 'https://starrfm.com.gh/feed/', homepage: 'https://starrfm.com.gh/', defaultCategory: Category.News },
  { name: 'GBC Ghana Online', url: 'https://www.gbcghanaonline.com/feed/', homepage: 'https://www.gbcghanaonline.com/', defaultCategory: Category.News },
  { name: 'Ghanaian Times', url: 'https://www.ghanaiantimes.com.gh/feed/', homepage: 'https://www.ghanaiantimes.com.gh/', defaultCategory: Category.News },
  { name: 'The Ghanaian Chronicle', url: 'https://thechronicle.com.gh/feed/', homepage: 'https://thechronicle.com.gh/', defaultCategory: Category.News },
  { name: 'DailyGuide Network', url: 'https://dailyguidenetwork.com/feed/', homepage: 'https://dailyguidenetwork.com/', defaultCategory: Category.News },
  { name: 'The Herald', url: 'https://theheraldghana.com/feed/', homepage: 'https://theheraldghana.com/', defaultCategory: Category.News },
  { name: 'NORVAN Reports', url: 'https://norvanreports.com/feed/', homepage: 'https://norvanreports.com/', defaultCategory: Category.Business },
  { name: 'The Fourth Estate', url: 'https://thefourthestate.net/feed/', homepage: 'https://thefourthestate.net/', defaultCategory: Category.News },
  { name: 'Mfidie.com', url: 'https://www.mfidie.com/feed/', homepage: 'https://www.mfidie.com/', defaultCategory: Category.Tech },
  { name: 'GhanaSummary', url: 'https://ghanasummary.com/feed/', homepage: 'https://ghanasummary.com/', defaultCategory: Category.News },
  { name: 'JBKlutse', url: 'https://jbklutse.com/feed/', homepage: 'https://jbklutse.com/', defaultCategory: Category.Tech },
  { name: 'Goldstreet Business', url: 'https://www.goldstreetbusiness.com/feed/', homepage: 'https://www.goldstreetbusiness.com/', defaultCategory: Category.Business },
  { name: 'GhanaSoccernet', url: 'https://ghanasoccernet.com/feed/', homepage: 'https://ghanasoccernet.com/', defaultCategory: Category.Sports },
  { name: 'EnewsGhana', url: 'https://enewsghana.com/feed/', homepage: 'https://enewsghana.com/', defaultCategory: Category.News },
  { name: 'Ghana News Prime', url: 'https://ghananewsprime.com/feed/', homepage: 'https://ghananewsprime.com/', defaultCategory: Category.News },
  { name: 'Success Africa', url: 'https://successafrica.info/feed/', homepage: 'https://successafrica.info/', defaultCategory: Category.News },
  { name: 'My News Ghana', url: 'https://mynewsghana.net/feed', homepage: 'https://mynewsghana.net/', defaultCategory: Category.News },
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', homepage: 'https://www.bbc.com/news/world', defaultCategory: Category.World },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', homepage: 'https://www.aljazeera.com/', defaultCategory: Category.World },
  { name: 'DW World', url: 'https://rss.dw.com/rdf/rss-en-world', homepage: 'https://www.dw.com/en/world/t-18213328', defaultCategory: Category.World },
  { name: 'France 24', url: 'https://www.france24.com/en/rss', homepage: 'https://www.france24.com/en/', defaultCategory: Category.World },
  { name: 'UN News', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml', homepage: 'https://news.un.org/en/', defaultCategory: Category.World },
  { name: 'Guardian World', url: 'https://www.theguardian.com/world/rss', homepage: 'https://www.theguardian.com/world', defaultCategory: Category.World },
  { name: 'The New York Times World', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', homepage: 'https://www.nytimes.com/section/world', defaultCategory: Category.World },
];

/** Bing News RSS discovers outlets whose own feeds are blocked or unavailable. */
export const DISCOVERY_QUERIES: DiscoveryQuery[] = [
  { label: 'Ghana headlines', query: 'Ghana', defaultCategory: Category.News },
  { label: 'Ghana politics', query: 'Ghana politics', defaultCategory: Category.News },
  { label: 'Ghana business', query: 'Ghana business economy', defaultCategory: Category.Business },
  { label: 'Ghana sports', query: 'Ghana sports', defaultCategory: Category.Sports },
  { label: 'Ghana technology', query: 'Ghana technology startup', defaultCategory: Category.Tech },
  { label: 'Ghana health', query: 'Ghana health', defaultCategory: Category.Lifestyle },
  { label: 'Ghana education', query: 'Ghana education', defaultCategory: Category.Lifestyle },
  { label: 'Ghana entertainment', query: 'Ghana entertainment music', defaultCategory: Category.Entertainment },
  { label: 'World headlines', query: 'World news', defaultCategory: Category.World },
  { label: 'Africa headlines', query: 'Africa world news', defaultCategory: Category.World },
  { label: 'Europe headlines', query: 'Europe world news', defaultCategory: Category.World },
];

const discoveryRssUrl = (query: string): string =>
  `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&setlang=en-GH&mkt=en-GH`;

const feedCache = new Map<string, { items: FeedItem[]; at: number }>();
const feedInFlight = new Map<string, Promise<FeedItem[]>>();

const normalizeHeadline = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const splitTitle = (title: string): { title: string; source: string } => {
  const parts = title.split(' - ');
  if (parts.length > 1) {
    return {
      title: parts.slice(0, -1).join(' - ').trim(),
      source: parts[parts.length - 1].trim(),
    };
  }
  return { title: title.trim(), source: 'Bing News' };
};

const isImageUrl = (value: unknown): value is string => {
  if (typeof value !== 'string' || !value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const wait = (ms: number): Promise<void> =>
  new Promise(resolve => window.setTimeout(resolve, ms));

const fetchJson = async (url: string): Promise<NewsFeedResponse> => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Feed request failed (${response.status})`);
    return (await response.json()) as NewsFeedResponse;
  } finally {
    window.clearTimeout(timer);
  }
};

const fetchItems = (
  key: string,
  rssUrl: string,
  count: number,
  force: boolean
): Promise<FeedItem[]> => {
  const cached = feedCache.get(key);
  if (!force && cached && Date.now() - cached.at < CACHE_MS) {
    return Promise.resolve(cached.items);
  }

  const pending = feedInFlight.get(key);
  if (pending) return pending;

  const params = new URLSearchParams({ rss_url: rssUrl, count: String(count) });
  const request = (async () => {
    const data = await fetchJson(`${RSS2JSON_URL}?${params.toString()}`);
    if (data.status !== 'ok' || !Array.isArray(data.items)) {
      throw new Error(data.message || 'Unexpected feed response');
    }

    const items = data.items.filter(
      (item): item is FeedItem =>
        !!item &&
        typeof item.title === 'string' &&
        !!item.title.trim() &&
        typeof item.link === 'string' &&
        !!item.link &&
        typeof item.guid === 'string' &&
        typeof item.pubDate === 'string'
    );

    feedCache.set(key, { items, at: Date.now() });
    return items;
  })();

  feedInFlight.set(key, request);
  const clear = () => feedInFlight.delete(key);
  request.then(clear, clear);
  return request;
};

const firstImage = (item: FeedItem): string | undefined => {
  const candidates = [
    item.thumbnail,
    item.enclosure?.thumbnail,
    item.enclosure?.link,
    item.enclosure?.media?.[0]?.link,
  ];
  return candidates.find(isImageUrl);
};

const toArticle = (
  item: FeedItem,
  sourceName: string,
  defaultCategory: Category,
  isDiscovery: boolean
): Article => {
  const parsed = isDiscovery ? splitTitle(item.title) : { title: item.title, source: sourceName };
  const sourceUrl = originalArticleUrl(item.link);
  const outlet = isDiscovery && parsed.source && parsed.source !== 'Bing News'
    ? parsed.source
    : isDiscovery
      ? sourceFromArticleUrl(sourceUrl, sourceName)
      : sourceName;
  const title = cleanText(parsed.title);
  const description = cleanText(item.description);
  const rawBody = item.content || item.description || '';
  const body = cleanText(rawBody);
  const categories = Array.isArray(item.categories) ? item.categories.join(' ') : '';
  const inferred = inferCategory(`${title} ${description} ${categories}`);
  // World-desk feeds stay on the World desk even when a headline mentions
  // business or health; Ghana feeds keep their existing keyword inference.
  const category =
    defaultCategory === Category.World
      ? Category.World
      : inferred === Category.News
        ? defaultCategory
        : inferred;
  const publishedAt = toIsoPublishedAt(item.pubDate) || new Date().toISOString();
  const image = firstImage(item);

  const summary =
    description && normalizeHeadline(description) !== normalizeHeadline(title)
      ? description
      : `Read the full report from ${outlet}.`;

  return {
    id: `publisher-${hashId(item.guid || item.link)}`,
    title,
    excerpt: summary.substring(0, 220),
    // Keep the publisher's own markup so LUTTERME can render the full story
    // in-app instead of sending readers away just to finish an article.
    bodyHtml: rawBody ? rawBody.substring(0, MAX_CONTENT_CHARS * 2) : undefined,
    content: [
      `Publisher syndication from ${outlet}. LUTTERME is crediting the original outlet; this is not LUTTERME original reporting.`,
      '',
      (body || summary).substring(0, MAX_CONTENT_CHARS),
      '',
      `Read the original report: ${sourceUrl}`,
    ].join('\n'),
    category,
    author: outlet,
    authorId: `publisher-${hashId(outlet)}`,
    publishedAt,
    imageUrl: image || createAnimatedArtwork(category, item.guid || item.link || title),
    views: 0,
    trending: false,
    status: 'published',
    sourceUrl,
    sourceName: outlet,
    sourceType: 'publisher',
    autoPublished: true,
  };
};

const runBatch = async <T,>(
  jobs: Array<() => Promise<T>>,
  onSuccess: (value: T, index: number) => void
): Promise<number> => {
  let succeeded = 0;
  for (let start = 0; start < jobs.length; start += BATCH_SIZE) {
    const batch = jobs.slice(start, start + BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(job => job()));
    results.forEach((result, offset) => {
      if (result.status === 'fulfilled') {
        onSuccess(result.value, start + offset);
        succeeded += 1;
      }
    });
    if (start + BATCH_SIZE < jobs.length) await wait(BATCH_DELAY_MS);
  }
  return succeeded;
};

/**
 * Scans named publisher feeds, Bing News discovery queries and Wikimedia's
 * current-events API. Partial failures are normal on the free bridge, so the
 * scan returns a coverage count and only throws when every source fails.
 */
export const fetchPublisherHeadlines = async (
  force = false
): Promise<PublisherScanResult> => {
  const collected: Article[] = [];
  // Wikimedia's API is keyless and browser-friendly, so it backs the World
  // desk when RSS2JSON has not cached a publisher feed yet.
  const wikimediaPromise = fetchWikimediaHeadlines(force).catch(() => [] as Article[]);

  const addItems = (
    items: FeedItem[],
    sourceName: string,
    defaultCategory: Category,
    isDiscovery: boolean
  ) => {
    collected.push(...items.map(item => toArticle(item, sourceName, defaultCategory, isDiscovery)));
  };

  const feedJobs = PUBLISHER_FEEDS.map(feed => () =>
    fetchItems(feed.name, feed.url, ITEMS_PER_FEED, force)
  );
  const rssSucceeded = await runBatch(feedJobs, (items, index) => {
    const feed = PUBLISHER_FEEDS[index];
    addItems(items, feed.name, feed.defaultCategory, false);
  });

  const discoveryJobs = DISCOVERY_QUERIES.map(entry => () =>
    fetchItems(`discovery:${entry.label}`, discoveryRssUrl(entry.query), ITEMS_PER_DISCOVERY, force)
  );
  const discoverySucceeded = await runBatch(discoveryJobs, (items, index) => {
    addItems(items, 'Bing News', DISCOVERY_QUERIES[index].defaultCategory, true);
  });

  const wikimediaArticles = await wikimediaPromise;
  collected.push(...wikimediaArticles);
  const feedsSucceeded = rssSucceeded + (wikimediaArticles.length > 0 ? 1 : 0);

  if (feedsSucceeded + discoverySucceeded === 0) {
    throw new Error('Publisher feeds are temporarily unavailable.');
  }

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const unique = collected
    .filter(article => {
      const headline = normalizeHeadline(article.title);
      if (!headline || seenIds.has(article.id) || seenTitles.has(headline)) return false;
      seenIds.add(article.id);
      seenTitles.add(headline);
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )
    .slice(0, MAX_ARTICLES);

  return {
    articles: unique,
    feedsSucceeded,
    feedsTotal: PUBLISHER_FEEDS.length + 1,
    discoverySucceeded,
    discoveryTotal: DISCOVERY_QUERIES.length,
  };
};
