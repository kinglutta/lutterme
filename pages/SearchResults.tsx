import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useArticles } from '../context/ArticleContext';
import NewsCard from '../components/NewsCard';
import { SEOHead, defaultMeta } from '../services/seo';

const SearchResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { publishedArticles } = useArticles();
  const query = searchParams.get('q')?.trim() || '';
  const [input, setInput] = useState(query);

  useEffect(() => {
    setInput(query);
  }, [query]);

  const results = useMemo(() => {
    const term = query.toLowerCase();
    if (!term) return publishedArticles;
    return publishedArticles.filter(article =>
      [article.title, article.excerpt, article.content, article.author, article.category]
        .some(value => value.toLowerCase().includes(term))
    );
  }, [publishedArticles, query]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (trimmed) navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <SEOHead
        title={query ? `Search: ${query} | LUTTERME` : 'Search | LUTTERME'}
        description="Search credited Ghana and world news across LUTTERME."
        path="/search"
        image={defaultMeta.image}
        type="website"
        noIndex
      />
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-ghana-red mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="max-w-3xl mx-auto mb-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-4">
          {query ? `Results for “${query}”` : 'All stories'}
        </h1>
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="search"
            value={input}
            onChange={event => setInput(event.target.value)}
            placeholder="Search headlines, authors or topics..."
            className="w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow"
            aria-label="Search stories"
          />
          <Search className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" />
        </form>
        {query && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
            {results.length} {results.length === 1 ? 'story' : 'stories'} found
          </p>
        )}
      </div>

      {query && results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map(article => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="max-w-3xl mx-auto text-center py-16 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 dark:text-gray-400">
            {query
              ? 'No published stories match your search. Try a different word or browse the homepage.'
              : 'Enter a word above to search published stories.'}
          </p>
          <Link to="/" className="inline-block mt-4 text-ghana-red font-semibold hover:underline">
            Browse latest stories
          </Link>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
