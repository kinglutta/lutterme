import { Article, Category } from '../types';
import { matchesKeywords } from '../utils/keywords';
import { categoryArtwork } from './articleArtwork';
import { originalArticleUrl, sourceFromArticleUrl } from './newsLinkUtils';

// Ghana and world headlines come from Bing News RSS, converted to JSON by
// RSS2JSON. Both services are free and work from the browser without an API key.
const RSS2JSON_URL = 'https://api.rss2json.com/v1/api.json';
const PAGE_SIZE = 10;
const CACHE_MS = 10 * 60 * 1000;

export interface NewsItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  guid: string;
  thumbnail?: string;
  author?: string;
}

export interface NewsFeedResponse {
  status: string;
  message?: string;
  items: NewsItem[];
}

export interface NewsAPIArticle extends Article {
  sourceUrl?: string;
  sourceName?: string;
  sourceIcon?: string;
  isLive?: boolean;
}

const categoryQueries: Record<Category, string> = {
  [Category.News]: 'Ghana',
  [Category.Sports]: 'Ghana sports',
  [Category.Business]: 'Ghana business economy',
  [Category.Tech]: 'Ghana technology startup',
  [Category.Entertainment]: 'Ghana entertainment music',
  [Category.Lifestyle]: 'Ghana health lifestyle',
  [Category.World]: 'World news',
};

/** Generated artwork replaces unrelated stock placeholders for live headlines. */
export const categoryImages: Record<Category, string> = categoryArtwork;

const keywordCategories: Array<{ category: Category; words: string[] }> = [
  { category: Category.Sports, words: ['sport', 'football', 'black stars', 'kotoko', 'hearts', 'afcon', 'world cup', 'nfl', 'basketball'] },
  { category: Category.Business, words: ['business', 'economy', 'cedi', 'bank', 'market', 'investment', 'trade', 'finance'] },
  { category: Category.Tech, words: ['tech', 'startup', 'digital', 'ai', 'software', 'innovation', 'telecom'] },
  { category: Category.Entertainment, words: ['music', 'movie', 'film', 'celebrity', 'entertainment', 'artist'] },
  { category: Category.Lifestyle, words: ['health', 'education', 'lifestyle', 'travel', 'food', 'culture'] },
  { category: Category.World, words: ['world', 'global', 'international', 'united nations', 'europe', 'africa', 'asia', 'americas', 'middle east'] },
];

export const inferCategory = (text: string): Category => {
  for (const entry of keywordCategories) {
    if (matchesKeywords(text, entry.words)) return entry.category;
  }
  return Category.News;
};

const itemCache = new Map<string, { items: NewsItem[]; at: number }>();
const itemInFlight = new Map<string, Promise<NewsItem[]>>();

const bingNewsFeed = (query: string): string =>
  `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&setlang=en-GH&mkt=en-GH`;

const fetchItems = (query: string, count: number): Promise<NewsItem[]> => {
  const cacheKey = `${query}:${count}`;
  const cached = itemCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_MS) return Promise.resolve(cached.items);

  // The ticker and the live feed request the same Ghana query with different
  // counts. Reuse the largest response already in flight or in cache.
  const existing = [...itemInFlight.entries()].find(([key]) => key.startsWith(`${query}:`));
  if (existing && Number(existing[0].split(':').pop()) >= count) return existing[1];

  const request = (async () => {
    const params = new URLSearchParams({
      rss_url: bingNewsFeed(query),
      count: String(count),
    });

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(`${RSS2JSON_URL}?${params.toString()}`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`News request failed (${response.status})`);

      const data: NewsFeedResponse = await response.json();
      if (data.status !== 'ok' || !Array.isArray(data.items)) {
        throw new Error(data.message || 'News service returned an unexpected response');
      }

      const items = data.items.filter(
        item =>
          item &&
          typeof item.title === 'string' && item.title.trim() &&
          typeof item.link === 'string' && item.link &&
          typeof item.guid === 'string' &&
          typeof item.pubDate === 'string'
      );

      itemCache.set(cacheKey, { items, at: Date.now() });
      return items;
    } finally {
      window.clearTimeout(timer);
    }
  })();

  itemInFlight.set(cacheKey, request);
  const clear = () => itemInFlight.delete(cacheKey);
  request.then(clear, clear);
  return request;
};

const decodeEntities = (value: string): string =>
  value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

export const cleanText = (value: string): string =>
  decodeEntities(value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).trim();

const splitTitle = (title: string): { title: string; source: string } => {
  const parts = title.split(' - ');
  if (parts.length > 1) {
    return { title: parts.slice(0, -1).join(' - ').trim(), source: parts[parts.length - 1].trim() };
  }
  return { title: title.trim(), source: 'Bing News' };
};

export const hashId = (value: string): string => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36);
};

export const toIsoPublishedAt = (pubDate: string): string => {
  if (!pubDate) return '';
  // RSS2JSON normally returns "2026-11-27 12:58:03" in UTC, but some feeds
  // use a full ISO string with an offset. Accept both.
  const naiveUtc = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(pubDate);
  const date = new Date(naiveUtc ? `${pubDate.replace(' ', 'T')}Z` : pubDate);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};

export const transformToArticle = (
  news: NewsItem,
  fallbackCategory: Category = Category.News
): NewsAPIArticle => {
  const parsed = splitTitle(news.title);
  const sourceUrl = originalArticleUrl(news.link);
  // Bing titles are usually plain headlines; recover the real outlet from the
  // original URL hidden inside the news redirect.
  const outlet =
    parsed.source && parsed.source !== 'Bing News'
      ? parsed.source
      : sourceFromArticleUrl(sourceUrl, parsed.source);
  const description = cleanText(news.description);
  const excerpt = description
    .replace(parsed.title, '')
    .replace(new RegExp(`-\\s*${parsed.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '')
    .trim()
    .substring(0, 200);
  const inferred = inferCategory(`${parsed.title} ${description}`);
  const category = inferred === Category.News ? fallbackCategory : inferred;

  return {
    id: `live-${hashId(news.guid || news.link || news.title)}`,
    title: parsed.title,
    excerpt: excerpt || `Read the latest report from ${outlet}.`,
    content: description || parsed.title,
    bodyHtml: news.description ? `<p>${news.description}</p>` : undefined,
    category,
    author: outlet,
    authorId: `source-${hashId(outlet)}`,
    publishedAt: toIsoPublishedAt(news.pubDate),
    imageUrl: news.thumbnail || categoryImages[category],
    views: 0,
    trending: false,
    status: 'published',
    sourceUrl,
    sourceName: outlet,
    sourceType: 'publisher',
  };
};

const toLiveArticles = (
  news: NewsItem[],
  category: Category,
  forceCategory = false
): NewsAPIArticle[] =>
  news.map(item => {
    const article = transformToArticle(item, category);
    return {
      ...article,
      category: forceCategory ? category : article.category,
      isLive: true,
    };
  });

export const fetchGhanaNews = async (
  page?: string
): Promise<{ articles: NewsAPIArticle[]; nextPage?: string }> => {
  const offset = Math.max(0, Number(page) || 0);
  const items = await fetchItems(categoryQueries[Category.News], 30);
  const pageItems = items.slice(offset, offset + PAGE_SIZE);
  const nextOffset = offset + PAGE_SIZE;

  return {
    articles: toLiveArticles(pageItems, Category.News),
    nextPage: nextOffset < items.length ? String(nextOffset) : undefined,
  };
};

export const fetchNewsByCategory = async (category: Category): Promise<NewsAPIArticle[]> => {
  const items = await fetchItems(categoryQueries[category] || categoryQueries[Category.News], 15);
  return toLiveArticles(items, category, true);
};

export const searchNews = async (query: string): Promise<NewsAPIArticle[]> => {
  const items = await fetchItems(query.trim() || 'Ghana', 20);
  return toLiveArticles(items, inferCategory(query));
};

export const fetchBreakingNews = async (): Promise<NewsAPIArticle[]> => {
  // Mix Ghana and world headlines so both desks stay visible in the ticker.
  // A failed query must not hide the other one.
  const [ghanaResult, worldResult] = await Promise.allSettled([
    fetchItems(categoryQueries[Category.News], 6),
    fetchItems(categoryQueries[Category.World], 6),
  ]);

  const ghanaArticles = toLiveArticles(
    ghanaResult.status === 'fulfilled' ? ghanaResult.value : [],
    Category.News
  );
  const worldArticles = toLiveArticles(
    worldResult.status === 'fulfilled' ? worldResult.value : [],
    Category.World,
    true
  );

  const mixed: NewsAPIArticle[] = [];
  for (let i = 0; i < Math.max(ghanaArticles.length, worldArticles.length); i += 1) {
    if (ghanaArticles[i]) mixed.push(ghanaArticles[i]);
    if (worldArticles[i]) mixed.push(worldArticles[i]);
  }

  if (mixed.length === 0) throw new Error('No breaking headlines available.');
  return mixed.slice(0, 8);
};
