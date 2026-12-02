/** Phase: Professional author pages for LUTTERME media house.
 *
 * Each author gets a dedicated page listing their articles with bio,
 * avatar, and contribution stats. Author data is derived from the
 * article library (localStorage / backend).
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import { useAuth } from '../context/AuthContext';
import { Article } from '../types';
import { SEOHead, defaultMeta } from '../services/seo';
import NewsCard from '../components/NewsCard';
import { formatArticleDate } from '../utils/dates';

interface AuthorInfo {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'writer' | 'user';
  avatar: string;
  bio?: string;
  totalArticles: number;
  totalViews: number;
  joinedAt: string;
}

const AuthorPage: React.FC = () => {
  const { authorId } = useParams<{ authorId: string }>();
  const { publishedArticles } = useArticles();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [author, setAuthor] = useState<AuthorInfo | null>(null);
  const [authorArticles, setAuthorArticles] = useState<Article[]>([]);

  useEffect(() => {
    if (!authorId) {
      navigate('/');
      return;
    }

    // Find all articles by this author (by authorId or a slug of the author name).
    const normalize = (value: string): string =>
      value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    const target = normalize(authorId);
    const authorArticleList = publishedArticles.filter(
      a => (a.authorId && a.authorId === authorId) || normalize(a.author) === target
    );

    if (authorArticleList.length === 0) {
      // Check if it's a known user
      navigate('/');
      return;
    }

    const firstArticle = authorArticleList[0];
    const totalViews = authorArticleList.reduce((sum, a) => sum + a.views, 0);

    // Try to find the user object for additional info
    const authorName = firstArticle.author;

    setAuthor({
      id: authorId,
      name: authorName,
      email: '',
      role: 'writer',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=CE1126&color=fff&size=128`,
      totalArticles: authorArticleList.length,
      totalViews,
      joinedAt: firstArticle.publishedAt,
    });

    setAuthorArticles(authorArticleList.sort((a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    ));
  }, [authorId, publishedArticles, navigate]);

  if (!author) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-6">
          <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M43 17v1m0 0l-3 3m3 3l3-3m-3-3V9m0 0l3 3m-3-3l3-3m-3 3V7m0 0l-3 3m3 3l3-3m-3-3V5m0 0l3 3m-3-3l3-3m-3 3V3m0 0l3 3m-3-3l3-3" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Author not found</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">The author you requested doesn't have any published articles.</p>
        <Link to="/" className="bg-ghana-red text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={`${author.name} | LUTTERME`}
        description={`Articles by ${author.name} on LUTTERME — ${author.totalArticles} published story${author.totalArticles === 1 ? '' : 's'}, ${author.totalViews} total views.`}
        path={`/author/${authorId}`}
        image={defaultMeta.image}
        type="website"
      />
      <div className="container mx-auto px-4 py-8">
        {/* Author Header */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8 flex flex-col lg:flex-row gap-6 items-start lg:items-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-ghana-red to-ghana-yellow flex-shrink-0 flex items-center justify-center text-white text-2xl font-black shadow-lg">
            {author.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">{author.name}</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              {author.role === 'admin' ? 'Administrator & Lead Editor' : 'Writer & Contributor'}
            </p>
            <div className="flex gap-3 text-sm">
              <div className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                <span className="font-semibold text-gray-900 dark:text-white">{author.totalArticles}</span> <span className="text-gray-500">stories</span>
              </div>
              <div className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                <span className="font-semibold text-gray-900 dark:text-white">{author.totalViews}</span> <span className="text-gray-500">views</span>
              </div>
              <div className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                <span className="font-semibold text-gray-900 dark:text-white">{formatArticleDate(author.joinedAt)}</span> <span className="text-gray-500">first published</span>
              </div>
            </div>
          </div>
          {user && (user.role === 'admin' || user.role === 'writer') && (
            <Link
              to={`/admin/editor`}
              className="bg-ghana-red text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors whitespace-nowrap"
            >
              Write New Story
            </Link>
          )}
        </div>

        {/* Author Articles */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Recent Stories by {author.name}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {author.totalArticles} story{author.totalArticles === 1 ? '' : 's'} published on LUTTERME
            </p>
          </div>
          <div className="p-6">
            {authorArticles.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                No published stories yet.
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {authorArticles.map(article => (
                  <NewsCard key={article.id} article={article} variant="standard" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AuthorPage;
