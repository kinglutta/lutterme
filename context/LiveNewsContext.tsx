import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import { Category } from '../types';
import {
  fetchGhanaNews,
  fetchNewsByCategory,
  searchNews,
  NewsAPIArticle,
} from '../services/newsApiService';

interface LiveNewsContextType {
  liveArticles: NewsAPIArticle[];
  isLoading: boolean;
  error: string | null;
  nextPage: string | null;
  hasMore: boolean;
  lastUpdated: Date | null;
  refreshNews: () => Promise<void>;
  loadMore: () => Promise<void>;
  searchLiveNews: (query: string) => Promise<void>;
  getCategoryNews: (category: Category) => Promise<NewsAPIArticle[]>;
}

const LiveNewsContext = createContext<LiveNewsContextType | undefined>(undefined);

type FeedMode = 'feed' | 'search' | 'category';

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

export const LiveNewsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [liveArticles, setLiveArticles] = useState<NewsAPIArticle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const modeRef = useRef<FeedMode>('feed');
  const requestIdRef = useRef(0);
  const loadedPagesRef = useRef(1);

  const refreshNews = useCallback(async (preserveExtended = false) => {
    modeRef.current = 'feed';
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const { articles, nextPage: newNextPage } = await fetchGhanaNews();
      if (requestId !== requestIdRef.current) return;

      if (preserveExtended && loadedPagesRef.current > 1) {
        // A background poll must not throw away pages the reader already loaded.
        setLiveArticles(prev => {
          const freshIds = new Set(articles.map(article => article.id));
          return [...articles, ...prev.filter(article => !freshIds.has(article.id))];
        });
      } else {
        loadedPagesRef.current = 1;
        setLiveArticles(articles);
        setNextPage(newNextPage || null);
      }
      setLastUpdated(new Date());
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(errorMessage(err, 'Failed to load live news. Please try again.'));
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!nextPage || isLoading || modeRef.current !== 'feed') return;

    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const { articles, nextPage: newNextPage } = await fetchGhanaNews(nextPage);
      if (requestId !== requestIdRef.current) return;
      setLiveArticles(prev => [...prev, ...articles]);
      setNextPage(newNextPage || null);
      loadedPagesRef.current += 1;
      setLastUpdated(new Date());
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(errorMessage(err, 'Failed to load more news.'));
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, [nextPage, isLoading]);

  const searchLiveNews = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        await refreshNews();
        return;
      }

      modeRef.current = 'search';
      const requestId = ++requestIdRef.current;
      setIsLoading(true);
      setError(null);

      try {
        const articles = await searchNews(query);
        if (requestId !== requestIdRef.current) return;
        setLiveArticles(articles);
        setNextPage(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        setError(errorMessage(err, 'Search failed. Please try again.'));
      } finally {
        if (requestId === requestIdRef.current) setIsLoading(false);
      }
    },
    [refreshNews]
  );

  const getCategoryNews = useCallback(async (category: Category): Promise<NewsAPIArticle[]> => {
    modeRef.current = 'category';
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const articles = await fetchNewsByCategory(category);
      if (requestId !== requestIdRef.current) return articles;
      setLiveArticles(articles);
      setNextPage(null);
      setLastUpdated(new Date());
      return articles;
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(errorMessage(err, `Failed to load ${category} news.`));
      }
      return [];
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshNews();
    // Auto-refresh only the main feed: polling must not overwrite search results.
    const interval = setInterval(() => {
      if (modeRef.current === 'feed' && !document.hidden) refreshNews(true);
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refreshNews]);

  return (
    <LiveNewsContext.Provider
      value={{
        liveArticles,
        isLoading,
        error,
        nextPage,
        hasMore: !!nextPage,
        lastUpdated,
        refreshNews,
        loadMore,
        searchLiveNews,
        getCategoryNews,
      }}
    >
      {children}
    </LiveNewsContext.Provider>
  );
};

export const useLiveNews = () => {
  const context = useContext(LiveNewsContext);
  if (context === undefined) {
    throw new Error('useLiveNews must be used within a LiveNewsProvider');
  }
  return context;
};
