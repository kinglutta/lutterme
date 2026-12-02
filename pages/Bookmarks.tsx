import React from 'react';
import { useBookmarks } from '../context/BookmarkContext';
import { useArticles } from '../context/ArticleContext';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Bookmark, ArrowLeft } from 'lucide-react';
import NewsCard from '../components/NewsCard';
import { SEOHead, defaultMeta } from '../services/seo';

const Bookmarks: React.FC = () => {
  const { user } = useAuth();
  const { bookmarks } = useBookmarks();
  const { articles } = useArticles();

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const bookmarkedArticles = articles.filter(article => bookmarks.includes(article.id));

  return (
    <div className="container mx-auto px-4 py-12">
      <SEOHead
        title="Saved Stories | LUTTERME"
        description="Your saved LUTTERME stories, ready to read in the app."
        path="/bookmarks"
        image={defaultMeta.image}
        type="website"
        noIndex
      />
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-ghana-red mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-ghana-yellow rounded-full flex items-center justify-center">
            <Bookmark className="w-6 h-6 text-ghana-black" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Saved Articles</h1>
            <p className="text-gray-600 dark:text-gray-400">{bookmarkedArticles.length} articles saved</p>
          </div>
        </div>

        {bookmarkedArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookmarkedArticles.map(article => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No saved articles yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Start saving articles to read later</p>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-ghana-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
            >
              Browse Articles
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
