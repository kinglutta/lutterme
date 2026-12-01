import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import { Article } from '../types';
import { MOCK_ARTICLES } from '../constants';
import { DESK_BRIEFS, DESK_BRIEFS_VERSION } from '../curated_briefs';
import { fetchPublisherHeadlines } from '../services/publisherFeedService';
import {
  isBackendEnabled,
  saveRemoteArticle,
  deleteRemoteArticle,
  fetchRemoteArticles,
  flushPendingBackendWrites,
} from '../services/backendApi';
import { readJSON, writeJSON } from '../utils/storage';

interface ArticleContextType {
  articles: Article[];
  publishedArticles: Article[];
  addArticle: (article: Article) => void;
  updateArticle: (article: Article) => void;
  deleteArticle: (id: string) => void;
  getArticle: (id: string) => Article | undefined;
  /** Auto-publishes new publisher headlines; returns how many were added. */
  importPublisherHeadlines: (force?: boolean) => Promise<number>;
  isImporting: boolean;
  lastPublisherImportAt: number | null;
  lastScanSources: string;
}

const ArticleContext = createContext<ArticleContextType | undefined>(undefined);

const STORAGE_KEY = 'lutterme_articles';
const LAST_IMPORT_KEY = 'lutterme_last_publisher_import';
const SCAN_SOURCES_KEY = 'lutterme_last_scan_sources';
const DESK_BRIEFS_VERSION_KEY = 'lutterme_desk_briefs_version';
const IMPORT_INTERVAL_MS = 10 * 60 * 1000;
const MAX_AUTO_ARTICLES = 120;

const normalizeHeadline = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const isArticle = (value: unknown): value is Article => {
  if (!value || typeof value !== 'object') return false;
  const article = value as Partial<Article>;
  return (
    typeof article.id === 'string' &&
    typeof article.title === 'string' &&
    typeof article.content === 'string' &&
    typeof article.status === 'string'
  );
};

const normalizeArticles = (articles: Article[]): Article[] => {
  const seen = new Set<string>();
  return articles.map((article, index) => {
    // Sample stories are editorial drafts, never published news. Demote any
    // copies left in older browser storage that still carry published status.
    const current = article.id.startsWith('seed-') && article.status === 'published'
      ? { ...article, status: 'draft' as const }
      : article;

    if (!seen.has(current.id)) {
      seen.add(current.id);
      return current;
    }
    // Older browser data contained duplicate seed IDs. Keep both stories,
    // but give the later one a stable, unique ID so links open the right article.
    let uniqueId = `${current.id}-${index + 1}`;
    while (seen.has(uniqueId)) uniqueId = `${uniqueId}-copy`;
    seen.add(uniqueId);
    return { ...current, id: uniqueId };
  });
};

const readArticles = (): Article[] => {
  const stored = readJSON<unknown>(STORAGE_KEY, null);
  if (!Array.isArray(stored)) return normalizeArticles(MOCK_ARTICLES);
  const valid = stored.filter(isArticle);
  // A stored empty array is intentional: the user deleted every article.
  return normalizeArticles(valid);
};

export const ArticleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [articles, setArticles] = useState<Article[]>(readArticles);
  const [isImporting, setIsImporting] = useState(false);
  const [lastPublisherImportAt, setLastPublisherImportAt] = useState<number | null>(() =>
    readJSON<number | null>(LAST_IMPORT_KEY, null)
  );
  const [lastScanSources, setLastScanSources] = useState<string>(() =>
    readJSON<string>(SCAN_SOURCES_KEY, 'Not scanned yet')
  );

  const articlesRef = useRef(articles);
  const lastImportRef = useRef(lastPublisherImportAt);
  const importInFlightRef = useRef(false);

  useEffect(() => {
    articlesRef.current = articles;
  }, [articles]);

  useEffect(() => {
    writeJSON(STORAGE_KEY, articles);
  }, [articles]);

  // Ship hand-curated, source-credited briefs to existing browser libraries
  // once. The version key means a deleted brief is not resurrected later.
  useEffect(() => {
    const appliedVersion = readJSON<number>(DESK_BRIEFS_VERSION_KEY, 0);
    if (appliedVersion >= DESK_BRIEFS_VERSION) return;

    setArticles(prev => {
      const knownIds = new Set(prev.map(article => article.id));
      return [...DESK_BRIEFS.filter(article => !knownIds.has(article.id)), ...prev];
    });
    writeJSON(DESK_BRIEFS_VERSION_KEY, DESK_BRIEFS_VERSION);
  }, []);

  const publishedArticles = useMemo(
    () => articles.filter(article => article.status === 'published'),
    [articles]
  );

  const addArticle = useCallback((article: Article) => {
    setArticles(prev => [article, ...prev.filter(item => item.id !== article.id)]);
    // Phase 9 backend delivery: mirror local writes to the production backend
    // when a backend base URL is configured. Falls back silently when unset.
    if (isBackendEnabled()) {
      void saveRemoteArticle(article);
    }
  }, []);

  const updateArticle = useCallback((updatedArticle: Article) => {
    setArticles(prev =>
      prev.map(article => (article.id === updatedArticle.id ? updatedArticle : article))
    );
    if (isBackendEnabled()) {
      void saveRemoteArticle(updatedArticle);
    }
  }, []);

  const deleteArticle = useCallback((id: string) => {
    setArticles(prev => prev.filter(article => article.id !== id));
    if (isBackendEnabled()) {
      void deleteRemoteArticle(id);
    }
  }, []);

  const getArticle = useCallback(
    (id: string) => articles.find(article => article.id === id),
    [articles]
  );

  const importPublisherHeadlines = useCallback(async (force = false): Promise<number> => {
    if (importInFlightRef.current) return 0;

    const now = Date.now();
    if (
      !force &&
      lastImportRef.current &&
      now - lastImportRef.current < IMPORT_INTERVAL_MS
    ) {
      return 0;
    }

    importInFlightRef.current = true;
    setIsImporting(true);

    try {
      const result = await fetchPublisherHeadlines(force);
      const knownIds = new Set([
        ...articlesRef.current.map(article => article.id),
        ...DESK_BRIEFS.map(article => article.id),
      ]);
      const knownTitles = new Set([
        ...articlesRef.current.map(article => normalizeHeadline(article.title)),
        ...DESK_BRIEFS.map(article => normalizeHeadline(article.title)),
      ]);
      const fresh = result.articles.filter(article =>
        !knownIds.has(article.id) && !knownTitles.has(normalizeHeadline(article.title))
      );

      if (fresh.length > 0) {
        const freshIds = new Set(fresh.map(article => article.id));
        const freshTitles = new Set(fresh.map(article => normalizeHeadline(article.title)));
        setArticles(prev => {
          const combined = [
            ...fresh,
            ...prev.filter(article =>
              !freshIds.has(article.id) && !freshTitles.has(normalizeHeadline(article.title))
            ),
          ];
          const automatic = combined
            .filter(article => article.autoPublished)
            .sort(
              (a, b) =>
                new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
            )
            .slice(0, MAX_AUTO_ARTICLES);
          const keep = new Set(automatic.map(article => article.id));
          return combined.filter(article => !article.autoPublished || keep.has(article.id));
        });
      }

      const checkedAt = Date.now();
      const coverage = `${result.feedsSucceeded + result.discoverySucceeded}/${result.feedsTotal + result.discoveryTotal} sources`;
      lastImportRef.current = checkedAt;
      setLastPublisherImportAt(checkedAt);
      setLastScanSources(coverage);
      writeJSON(LAST_IMPORT_KEY, checkedAt);
      writeJSON(SCAN_SOURCES_KEY, coverage);
      return fresh.length;
    } catch (error) {
      console.warn('AutoWire scan failed:', error);
      setLastScanSources('Sources unavailable — will retry');
      return 0;
    } finally {
      importInFlightRef.current = false;
      setIsImporting(false);
    }
  }, []);

  // Phase 9 backend delivery: hydrate the local library from the production
  // backend when a backend base URL is configured. Without a backend the local
  // demo library is used exactly as before.
  useEffect(() => {
    let cancelled = false;

    if (!isBackendEnabled()) return;

    const loadRemoteLibrary = async () => {
      const remoteArticles = await fetchRemoteArticles();
      if (cancelled || !remoteArticles) return;
      const knownIds = new Set(articlesRef.current.map(article => article.id));
      const knownTitles = new Set([
        ...articlesRef.current.map(article => normalizeHeadline(article.title)),
        ...DESK_BRIEFS.map(article => normalizeHeadline(article.title)),
      ]);
      const fresh = remoteArticles.filter(
        article => !knownIds.has(article.id) && !knownTitles.has(normalizeHeadline(article.title))
      );
      if (fresh.length > 0) {
        setArticles(prev => [...fresh, ...prev]);
      }
    };

    void loadRemoteLibrary();

    // Phase 10 backend ops hardening: replay queued offline writes once the
    // backend library load has been attempted so transient outages converge.
    void flushPendingBackendWrites();

    return () => {
      cancelled = true;
    };
  }, []);

  // AutoWire runs for every visitor while the app tab is open. New stories are
  // published with outlet credit and an original-source link, not hidden away.
  useEffect(() => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    importPublisherHeadlines();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') importPublisherHeadlines();
    }, IMPORT_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [importPublisherHeadlines]);

  return (
    <ArticleContext.Provider
      value={{
        articles,
        publishedArticles,
        addArticle,
        updateArticle,
        deleteArticle,
        getArticle,
        importPublisherHeadlines,
        isImporting,
        lastPublisherImportAt,
        lastScanSources,
      }}
    >
      {children}
    </ArticleContext.Provider>
  );
};

export const useArticles = () => {
  const context = useContext(ArticleContext);
  if (context === undefined) {
    throw new Error('useArticles must be used within an ArticleProvider');
  }
  return context;
};
