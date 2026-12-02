/** Phase: Production SEO infrastructure for LUTTERME.
 *
 * Dynamic document head management, JSON-LD structured data, and SEO
 * utilities so every article, category, and landing page is fully
 * discoverable by search engines and social platforms.
 */

import { useEffect, useState, ReactNode } from 'react';

/** Canonical base URL for the deployed site. */
export const SITE_URL = 'https://kinglutta.github.io/lutterme';
export const SITE_NAME = 'LUTTERME — Ghana\'s Modern Pulse';
export const SITE_DESCRIPTION =
  'Real-time Ghana news, sports, business, entertainment, and community media with live radio and TV. Credited publisher briefs, animated artwork, and in-app reading without leaving the site.';
export const TWITTER_HANDLE = '@lutterme';
export const DEFAULT_IMAGE = '/lutterme/assets/og-image.png';
export const LOGO_IMAGE = '/lutterme/assets/icon-512.png';

/** Build a fully-qualified URL for a path. */
export const siteUrl = (path: string): string => {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${p}`;
};

/** JSON-LD Organization for LUTTERME Media Group. */
export const organizationJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'LUTTERME Media Group',
  url: SITE_URL,
  logo: `${SITE_URL}${LOGO_IMAGE}`,
  image: `${SITE_URL}${DEFAULT_IMAGE}`,
  description: SITE_DESCRIPTION,
  founder: 'LUTTERME Media Group',
  foundingDate: '2024',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+233-30-123-4567',
    contactType: 'customer service',
    email: 'contact@lutterme.gh',
    availableLanguage: ['en'],
  },
  sameAs: ['https://kinglutta.github.io/lutterme/'],
});

/** JSON-LD NewsArticle for an article page. */
export const articleJsonLd = (article: {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  author: string;
  authorId?: string;
  publishedAt: string;
  category: string;
  imageUrl: string;
  sourceName?: string;
  sourceUrl?: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  '@id': `${SITE_URL}/article/${article.id}`,
  headline: article.title,
  description: article.excerpt,
  articleBody: article.content || article.excerpt,
  url: `${SITE_URL}/article/${article.id}`,
  image: article.imageUrl ? `${SITE_URL}${article.imageUrl}` : undefined,
  datePublished: article.publishedAt,
  dateModified: article.publishedAt,
  author: {
    '@type': 'Person',
    name: article.author,
    url: article.authorId ? `${SITE_URL}/author/${article.authorId}` : undefined,
  },
  publisher: organizationJsonLd(),
  articleSection: article.category,
  ...(article.sourceUrl ? { isPartOf: { '@type': 'WebPage', url: article.sourceUrl } } : {}),
  ...(article.sourceName
    ? {
        about: {
          '@type': 'Organization',
          name: article.sourceName,
          url: article.sourceUrl,
        },
      }
    : {}),
});

/** JSON-LD BreadcrumbList for navigation context. */
export const breadcrumbJsonLd = (items: Array<{ name: string; url: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url.startsWith('http') ? item.url : siteUrl(item.url),
  })),
});

/** JSON-LD WebSite with search action. */
export const websiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  publisher: organizationJsonLd(),
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/search?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
});

/** JSON-LD payload: a single schema object or a list of them. */
export type JsonLd = Record<string, unknown> | Array<Record<string, unknown>>;

type MetaProps = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  publishedAt?: string;
  author?: string;
  section?: string;
  noIndex?: boolean;
  canonical?: string;
  article?: {
    sourceName?: string;
    sourceUrl?: string;
  };
};

/** Default page meta tags used when page-specific data is missing. */
export const defaultMeta = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  path: '/',
  image: DEFAULT_IMAGE,
  type: 'website',
};

/** Builds the complete set of <meta> / <link> elements for a page. */
export const buildPageMeta = (props: MetaProps): Array<{ tag: 'meta' | 'link'; attrs: Record<string, string> }> => {
  const title: string = props.title ?? defaultMeta.title;
  const description: string = props.description ?? defaultMeta.description;
  const path: string = props.path ?? defaultMeta.path;
  const image: string = props.image ?? defaultMeta.image;
  const type: string = props.type ?? defaultMeta.type;
  const noIndex: boolean = props.noIndex ?? false;
  const canonical: string | undefined = props.canonical;

  const fullUrl = canonical ?? siteUrl(path);
  const fullImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;
  const robots = noIndex ? 'noindex,nofollow' : 'index,follow';

  const meta: Array<{ tag: 'meta' | 'link'; attrs: Record<string, string> }> = [
    { tag: 'meta', attrs: { name: 'title', content: title } },
    { tag: 'meta', attrs: { name: 'description', content: description } },
    { tag: 'meta', attrs: { name: 'robots', content: robots } },
    { tag: 'meta', attrs: { property: 'og:title', content: title } },
    { tag: 'meta', attrs: { property: 'og:description', content: description } },
    { tag: 'meta', attrs: { property: 'og:type', content: type } },
    { tag: 'meta', attrs: { property: 'og:url', content: fullUrl } },
    { tag: 'meta', attrs: { property: 'og:image', content: fullImage } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: SITE_NAME } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: fullImage } },
    { tag: 'meta', attrs: { name: 'twitter:creator', content: TWITTER_HANDLE } },
    { tag: 'meta', attrs: { name: 'author', content: 'LUTTERME Media Group' } },
    { tag: 'link', attrs: { rel: 'canonical', href: fullUrl } },
  ];

  if (props.publishedAt) {
    meta.push({ tag: 'meta', attrs: { property: 'article:published_time', content: props.publishedAt } });
  }
  if (props.author) {
    meta.push({ tag: 'meta', attrs: { property: 'article:author', content: props.author } });
  }
  if (props.section) {
    meta.push({ tag: 'meta', attrs: { property: 'article:section', content: props.section } });
  }

  return meta;
};

/** HeadManager: imperative document head manager for dynamic pages. */
export class HeadManager {
  private previousTitle: string | null = null;
  private previousMeta: Array<HTMLMetaElement> = [];
  private previousLinks: Array<HTMLLinkElement> = [];
  private previousJsonLd: Array<HTMLScriptElement> = [];

  update(props: MetaProps, jsonLd?: JsonLd) {
    this.clear();

    document.title = props.title ?? defaultMeta.title;
    this.previousTitle = document.title;

    const elements = buildPageMeta(props);
    for (const { tag, attrs } of elements) {
      if (tag === 'meta') {
        const el = document.createElement('meta');
        for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
        el.setAttribute('data-lutterme-seo', 'true');
        document.head.appendChild(el);
        this.previousMeta.push(el);
      } else {
        const el = document.createElement('link');
        for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
        el.setAttribute('data-lutterme-seo', 'true');
        document.head.appendChild(el);
        this.previousLinks.push(el);
      }
    }

    if (jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      script.setAttribute('data-lutterme-seo', 'true');
      document.head.appendChild(script);
      this.previousJsonLd.push(script);
    }
  }

  clear() {
    document.querySelectorAll('[data-lutterme-seo="true"]').forEach(el => el.remove());
    this.previousMeta = [];
    this.previousLinks = [];
    this.previousJsonLd = [];
  }
}

/** React hook + component to manage document head declaratively. */
export const useSEO = (props: MetaProps, jsonLd?: JsonLd) => {
  const [manager] = useState(() => new HeadManager());
  const {
    title,
    description,
    path,
    image,
    type,
    publishedAt,
    author,
    section,
    noIndex,
    canonical,
    article,
  } = props;
  const articleSourceName = article?.sourceName;
  const articleSourceUrl = article?.sourceUrl;

  useEffect(() => {
    manager.update(
      {
        title,
        description,
        path,
        image,
        type,
        publishedAt,
        author,
        section,
        noIndex,
        canonical,
        article:
          articleSourceName || articleSourceUrl
            ? { sourceName: articleSourceName, sourceUrl: articleSourceUrl }
            : undefined,
      },
      jsonLd
    );
    return () => manager.clear();
  }, [
    manager,
    title,
    description,
    path,
    image,
    type,
    publishedAt,
    author,
    section,
    noIndex,
    canonical,
    articleSourceName,
    articleSourceUrl,
    jsonLd,
  ]);

  return null;
};

export const SEOHead: React.FC<{ children?: ReactNode } & MetaProps & { jsonLd?: JsonLd }> = ({
  children: _children,
  jsonLd,
  ...props
}) => {
  useSEO(props, jsonLd);
  return null;
};
export default SEOHead;
