import { Article, Category } from '../types';
import { cleanText, hashId } from './newsApiService';
import { createAnimatedArtwork } from './articleArtwork';

/**
 * Wikimedia's featured feed exposes a small, curated "current events" list
 * through a free, keyless JSON API that works directly from the browser. It is
 * used as the always-available backbone of the World desk: if RSS2JSON has not
 * cached a news outlet's feed yet, readers still get sourced world briefs.
 */
interface WikimediaLink {
  displaytitle?: string;
  extract?: string;
  content_urls?: {
    desktop?: {
      page?: string;
    };
  };
}

interface WikimediaNewsItem {
  story?: string;
  links?: WikimediaLink[];
}

interface WikimediaFeaturedResponse {
  news?: WikimediaNewsItem[];
}

const WIKIMEDIA_URL = 'https://api.wikimedia.org/feed/v1/wikipedia/en/featured';
const CACHE_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15000;
const SOURCE_NAME = 'Wikipedia Current Events';

let cache: { articles: Article[]; at: number } | null = null;
let inFlight: Promise<Article[]> | null = null;

const tidyText = (value: string): string =>
  cleanText(value)
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const datePath = (date: Date): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
};

const toArticle = (item: WikimediaNewsItem): Article | null => {
  const rawStory = typeof item.story === 'string' ? item.story : '';
  const story = tidyText(rawStory);
  const links = Array.isArray(item.links) ? item.links : [];
  const primary =
    links.find(link =>
      typeof link.content_urls?.desktop?.page === 'string' &&
      !!link.content_urls.desktop.page
    ) || links[0];
  const sourceUrl =
    primary?.content_urls?.desktop?.page ||
    'https://en.wikipedia.org/wiki/Portal:Current_events';
  const headlineSource = story || tidyText(primary?.displaytitle || '');
  if (!headlineSource) return null;

  const title =
    headlineSource.length > 150
      ? `${headlineSource.slice(0, 147).trimEnd()}…`
      : headlineSource;
  const extract = tidyText(primary?.extract || '');
  const notice =
    'Current-events summary from Wikipedia, delivered by Wikimedia’s free API. LUTTERME is crediting the source; this is not LUTTERME original reporting.';

  const paragraphs = [
    story ? `<p>${escapeHtml(story)}</p>` : '',
    extract && extract !== story ? `<p>${escapeHtml(extract)}</p>` : '',
    `<p>${escapeHtml(notice)}</p>`,
  ].filter(Boolean);

  const plain = [
    notice,
    '',
    story || extract,
    extract && extract !== story ? extract : '',
    '',
    `Original source: ${sourceUrl}`,
  ].filter(value => value !== undefined).join('\n');

  return {
    id: `wikimedia-${hashId(sourceUrl + headlineSource)}`,
    title,
    excerpt: (extract || story || headlineSource).substring(0, 220),
    bodyHtml: paragraphs.join(''),
    content: plain,
    category: Category.World,
    author: SOURCE_NAME,
    authorId: 'wikimedia-current-events',
    // The event may be older; this is today's current-events feed publication.
    publishedAt: new Date().toISOString(),
    imageUrl: createAnimatedArtwork(Category.World, sourceUrl + headlineSource),
    views: 0,
    trending: false,
    status: 'published',
    sourceUrl,
    sourceName: SOURCE_NAME,
    sourceType: 'publisher',
    autoPublished: true,
  };
};

const load = async (): Promise<Article[]> => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${WIKIMEDIA_URL}/${datePath(new Date())}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Wikimedia feed failed (${response.status})`);
    const data = (await response.json()) as WikimediaFeaturedResponse;
    if (!Array.isArray(data.news)) return [];

    const seen = new Set<string>();
    return data.news
      .map(toArticle)
      .filter((article): article is Article => !!article)
      .filter(article => {
        if (seen.has(article.id)) return false;
        seen.add(article.id);
        return true;
      });
  } finally {
    window.clearTimeout(timer);
  }
};

/** Keyless world briefs with short caching and in-flight request deduplication. */
export const fetchWikimediaHeadlines = (force = false): Promise<Article[]> => {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) {
    return Promise.resolve(cache.articles);
  }
  if (inFlight) return inFlight;

  const request = load()
    .then(articles => {
      if (articles.length > 0) cache = { articles, at: Date.now() };
      return articles;
    })
    .finally(() => {
      inFlight = null;
    });

  inFlight = request;
  return request;
};
