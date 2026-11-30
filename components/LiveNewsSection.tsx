import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveNews } from '../context/LiveNewsContext';
import { RefreshCw, Clock, ChevronDown, Loader2, AlertCircle } from 'lucide-react';
import { Category } from '../types';
import NewsCard from './NewsCard';

const LiveNewsSection: React.FC = () => {
  const { liveArticles, isLoading, error, hasMore, lastUpdated, refreshNews, loadMore } = useLiveNews();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const formatLastUpdated = () => {
    if (!lastUpdated) return '';
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastUpdated.getTime()) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return lastUpdated.toLocaleTimeString();
  };

  const filteredArticles = selectedCategory 
    ? liveArticles.filter(a => a.category === selectedCategory)
    : liveArticles;

  const categories = [
    { label: 'All', value: null },
    { label: 'News', value: Category.News },
    { label: 'World', value: Category.World },
    { label: 'Sports', value: Category.Sports },
    { label: 'Business', value: Category.Business },
    { label: 'Tech', value: Category.Tech },
  ];

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Live News Feed</h2>
          </div>
          <Link to="/live-news" className="text-xs font-semibold text-ghana-red hover:underline">
            View full feed
          </Link>
          {lastUpdated && (
            <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Updated {formatLastUpdated()}
            </span>
          )}
        </div>
        
        <button 
          onClick={refreshNews}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-ghana-red dark:hover:text-red-400 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(cat => (
          <button
            key={cat.label}
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              selectedCategory === cat.value 
                ? 'bg-ghana-red text-white' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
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
            {filteredArticles.slice(0, 6).map(article => (
              <div key={article.id} className="group relative">
                <div className="absolute top-2 right-2 z-10 flex items-center gap-1 px-2 py-1 bg-red-500 text-white rounded-full text-xs font-bold">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                  LIVE
                </div>
                <div className="absolute top-2 left-2 z-10">
                  {article.sourceName && (
                    <span className="px-2 py-1 bg-black/70 text-white rounded text-xs font-medium">
                      {article.sourceName}
                    </span>
                  )}
                </div>
                <NewsCard article={article} />
                {article.sourceUrl && (
                  <Link
                    to={`/article/${article.id}`}
                    state={{ article }}
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4"
                    aria-label={`Read ${article.title} in LUTTERME`}
                  >
                    <span className="flex items-center gap-1 px-3 py-1.5 bg-ghana-black text-white rounded-lg text-sm font-medium">
                      Read in LUTTERME <ChevronDown className="w-3 h-3 -rotate-90" />
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>

          {hasMore && !selectedCategory && (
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

      {!isLoading && filteredArticles.length === 0 && !error && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No live news available at the moment.
        </div>
      )}
    </section>
  );
};

export default LiveNewsSection;
