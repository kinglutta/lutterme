import { describe, it, expect } from 'vitest';
import {
  SITE_URL,
  SITE_NAME,
  siteUrl,
  buildPageMeta,
  organizationJsonLd,
  websiteJsonLd,
  articleJsonLd,
  breadcrumbJsonLd,
  defaultMeta,
} from '../seo';

const findMeta = (
  tags: ReturnType<typeof buildPageMeta>,
  key: string,
  value: string
): string | undefined => {
  const match = tags.find(tag => tag.attrs[key] === value);
  return match?.attrs.content ?? match?.attrs.href;
};

describe('SEO service', () => {
  it('builds fully-qualified URLs', () => {
    expect(siteUrl('/article/1')).toBe(`${SITE_URL}/article/1`);
    expect(siteUrl('article/1')).toBe(`${SITE_URL}/article/1`);
  });

  it('emits default metadata when no props are supplied', () => {
    const tags = buildPageMeta({});
    expect(findMeta(tags, 'property', 'og:title')).toBe(defaultMeta.title);
    expect(findMeta(tags, 'name', 'robots')).toBe('index,follow');
    expect(findMeta(tags, 'rel', 'canonical')).toBe(`${SITE_URL}/`);
  });

  it('overrides title, description, and path', () => {
    const tags = buildPageMeta({
      title: 'Budget 2026 | LUTTERME',
      description: 'Ghana budget coverage.',
      path: '/article/budget-2026',
    });
    expect(findMeta(tags, 'property', 'og:title')).toBe('Budget 2026 | LUTTERME');
    expect(findMeta(tags, 'name', 'description')).toBe('Ghana budget coverage.');
    expect(findMeta(tags, 'property', 'og:url')).toBe(`${SITE_URL}/article/budget-2026`);
  });

  it('marks no-index pages correctly', () => {
    const tags = buildPageMeta({ noIndex: true });
    expect(findMeta(tags, 'name', 'robots')).toBe('noindex,nofollow');
  });

  it('honours an explicit canonical URL', () => {
    const tags = buildPageMeta({ canonical: 'https://example.com/canonical' });
    expect(findMeta(tags, 'rel', 'canonical')).toBe('https://example.com/canonical');
  });

  it('adds article-specific meta tags when provided', () => {
    const tags = buildPageMeta({
      type: 'article',
      publishedAt: '2026-01-01T00:00:00.000Z',
      author: 'Ama Mensah',
      section: 'News',
    });
    expect(findMeta(tags, 'property', 'og:type')).toBe('article');
    expect(findMeta(tags, 'property', 'article:author')).toBe('Ama Mensah');
    expect(findMeta(tags, 'property', 'article:section')).toBe('News');
    expect(findMeta(tags, 'property', 'article:published_time')).toBe('2026-01-01T00:00:00.000Z');
  });

  it('builds a valid Organization JSON-LD object', () => {
    const org = organizationJsonLd();
    expect(org['@type']).toBe('Organization');
    expect(org.url).toBe(SITE_URL);
    expect(org['@context']).toBe('https://schema.org');
  });

  it('builds a WebSite JSON-LD with search action', () => {
    const site = websiteJsonLd();
    expect(site['@type']).toBe('WebSite');
    expect(site.name).toBe(SITE_NAME);
    expect(site.potentialAction.target).toContain('search');
  });

  it('builds a NewsArticle JSON-LD with author and publisher', () => {
    const article = articleJsonLd({
      id: 'abc123',
      title: 'Ghana wins',
      excerpt: 'A short excerpt',
      author: 'Ama Mensah',
      authorId: 'ama-mensah',
      publishedAt: '2026-01-01T00:00:00.000Z',
      category: 'Sports',
      imageUrl: '/lutterme/assets/hero-banner.svg',
      sourceName: 'GNA',
      sourceUrl: 'https://gna.org.gh/story',
    });

    expect(article['@type']).toBe('NewsArticle');
    expect(article.headline).toBe('Ghana wins');
    expect(article.author.name).toBe('Ama Mensah');
    expect(article.author.url).toBe(`${SITE_URL}/author/ama-mensah`);
    expect(article.publisher['@type']).toBe('Organization');
    expect(article.isPartOf).toEqual({ '@type': 'WebPage', url: 'https://gna.org.gh/story' });
    expect(article.about).toMatchObject({ name: 'GNA', url: 'https://gna.org.gh/story' });
  });

  it('builds breadcrumb JSON-LD with 1-based positions', () => {
    const crumbs = breadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'News', url: '/category/news' },
    ]);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement).toHaveLength(2);
    expect(crumbs.itemListElement[0]).toMatchObject({ position: 1, name: 'Home' });
    expect(crumbs.itemListElement[1].item).toBe(`${SITE_URL}/category/news`);
  });
});
