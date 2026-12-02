import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead, defaultMeta } from '../services/seo';
import { useLiveNews } from '../context/LiveNewsContext';
import { RefreshCw, Clock, ChevronDown, Loader2, AlertCircle, Search, ArrowLeft } from 'lucide-react';
import { Category } from '../types';
import { formatArticleDate } from '../utils/dates';
import ArticleImage from '../components/ArticleImage';

const LiveNewsPage: React.FC = () => {
  const {
    liveArticles,
    isLoading,
    error,
    hasMore,
    lastUpdated,
    refreshNews,
    loadMore,
    searchLiveNews,
    getCategoryNews,
  } = useLiveNews();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [now, setNow] = useState(Date.now());

  // Keep the relative "last updated" label fresh without waiting for a refetch.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const formatLastUpdated = () => {
    if (!lastUpdated) return '';
    const diff = Math.floor((now - lastUpdated.getTime()) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return lastUpdated.toLocaleTimeString('en-GB', {
      timeZone: 'Africa/Accra',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchLiveNews(searchQuery);
      setSelectedCategory(null);
    }
  };

  const handleCategory = (value: Category | null) => {
    setSelectedCategory(value);
    setSearchQuery('');
    if (value) {
      getCategoryNews(value);
    } else {
      refreshNews();
    }
  };

  const categories = [
    { label: 'All', value: null },
    { label: 'News', value: Category.News },
    { label: 'World', value: Category.World },
    { label: 'Sports', value: Category.Sports },
    { label: 'Business', value: Category.Business },
    { label: 'Tech', value: Category.Tech },
    { label: 'Entertainment', value: Category.Entertainment },
    { label: 'Lifestyle', value: Category.Lifestyle },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8">
      <SEOHead
        title="Live News Feed | LUTTERME"
        description="Follow the LUTTERME live news feed as credited Ghana and world headlines update through the day."
        path="/live-news"
        image={defaultMeta.image}
        type="website"
      />
      <div className="container mx-auto px-4">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-ghana-red mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Live News Feed</h1>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Headlines from Ghana and around the world via Bing News and publisher RSS
              {lastUpdated && (
                <span className="ml-2 text-xs flex items-center gap-1 inline-flex">
                  <Clock className="w-3 h-3" /> Last updated: {formatLastUpdated()}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            </form>

            <button
              onClick={() => {
                setSelectedCategory(null);
                setSearchQuery('');
                refreshNews();
              }}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-ghana-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map(cat => (
            <button
              key={cat.label}
              onClick={() => handleCategory(cat.value)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-ghana-red text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {isLoading && liveArticles.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-ghana-red" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveArticles.map(article => {
                const publishedAt = article.publishedAt ? new Date(article.publishedAt).getTime() : 0;
                const isRecent = Number.isFinite(publishedAt) && now - publishedAt < 60 * 60 * 1000;

                return (
                  <article key={article.id} className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="relative">
                      <ArticleImage
                        article={article}
                        alt={article.title}
                        className="h-48 w-full object-cover"
                      />
                      <div className="absolute top-2 left-2 flex items-center gap-2">
                        {article.isLive && isRecent ? (
                          <span className="flex items-center gap-1 px-2 py-1 bg-red-500 text-white rounded-full text-xs font-bold">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                            NEW
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-black/70 text-white rounded-full text-xs font-medium">
                            Headline
                          </span>
                        )}
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className="px-2 py-1 bg-black/70 text-white rounded text-xs font-medium">
                          {article.sourceName}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <span className="text-xs font-bold text-ghana-red uppercase">{article.category}</span>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-2 line-clamp-2 group-hover:text-ghana-red transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                        {article.excerpt}
                      </p>

                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {article.author} | {formatArticleDate(article.publishedAt)}
                        </div>
                        {article.sourceUrl && (
                          <Link
                            to={`/article/${article.id}`}
                            state={{ article }}
                            className="flex items-center gap-1 text-sm font-medium text-ghana-red hover:underline"
                          >
                            Read in LUTTERME <ChevronDown className="w-3 h-3 -rotate-90" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {hasMore && !selectedCategory && !searchQuery && (
              <div className="text-center mt-8">
                <button
                  onClick={loadMore}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  Load More News
                </button>
              </div>
            )}
          </>
        )}

        {!isLoading && liveArticles.length === 0 && !error && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            {searchQuery
              ? `No results for "${searchQuery}"`
              : selectedCategory
                ? `No ${selectedCategory} headlines available right now.`
                : 'No live news available at the moment.'}
          </div>
        )}

        <div className="mt-12 text-center text-xs text-gray-400">
          Headlines from{' '}
          <Link to="/sources" className="hover:text-ghana-red">Bing News</Link>
          {' '}via{' '}
          <Link to="/sources" className="hover:text-ghana-red">RSS2JSON</Link>
          {' '}· Publisher thumbnails where available; generated LUTTERME artwork otherwise
        </div>
      </div>
    </div>
  );
};

export default LiveNewsPage;
