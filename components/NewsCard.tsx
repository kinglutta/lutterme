import React from 'react';
import { Article } from '../types';
import { Link } from 'react-router-dom';
import { Clock, Eye } from 'lucide-react';
import { formatArticleDate } from '../utils/dates';
import ArticleImage from './ArticleImage';

interface NewsCardProps {
  article: Article;
  variant?: 'standard' | 'compact' | 'featured';
}

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  News: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-ghana-red dark:text-red-400', border: 'border-red-100 dark:border-red-900/50' },
  Sports: { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-ghana-green dark:text-green-400', border: 'border-green-100 dark:border-green-900/50' },
  Business: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-400', border: 'border-yellow-100 dark:border-yellow-900/50' },
  Technology: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-100 dark:border-purple-900/50' },
  Entertainment: { bg: 'bg-pink-50 dark:bg-pink-900/20', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-100 dark:border-pink-900/50' },
  Lifestyle: { bg: 'bg-teal-50 dark:bg-teal-900/20', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-100 dark:border-teal-900/50' },
  World: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-100 dark:border-blue-900/50' },
};

const readTime = (content: string): string => {
  const wpm = 220;
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / wpm);
  return `${minutes} min read`;
};

const NewsCard: React.FC<NewsCardProps> = ({ article, variant = 'standard' }) => {
  const isSyndicated =
    !!article.sourceName || article.sourceType === 'publisher' || article.autoPublished === true;
  const sourceLabel =
    article.sourceName && article.author !== article.sourceName
      ? `${article.author} · via ${article.sourceName}`
      : article.sourceName || article.author;
  const styles = categoryColors[article.category] || categoryColors.News;
  const rt = readTime(article.content);

  if (variant === 'featured') {
    return (
      <Link to={`/article/${article.id}`} className="group relative h-96 w-full block overflow-hidden rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800">
        <ArticleImage
          article={article}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
        <div className="absolute left-0 top-0 flex flex-wrap gap-2 p-5">
          <span className={styles.bg + ' ' + styles.text + ' px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm'}>
            {article.category}
          </span>
          {isSyndicated && (
            <span className="rounded-lg border border-white/40 bg-black/45 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              Publisher brief
            </span>
          )}
        </div>
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-8 text-white md:w-3/4">
          <div className="flex items-center gap-2 text-xs text-ghana-yellow font-bold uppercase tracking-wider mb-2">
            <Clock className="w-3 h-3" /> {rt} · {formatArticleDate(article.publishedAt)}
          </div>
          <h2 className="mb-2 text-3xl md:text-4xl font-bold leading-tight group-hover:text-ghana-yellow transition-colors drop-shadow-sm">
            {article.title}
          </h2>
          <p className="mb-4 hidden text-gray-200 line-clamp-2 md:block">{article.excerpt}</p>
          <div className="flex items-center gap-4 text-xs text-gray-300">
            <span className="font-medium">{sourceLabel}</span>
            <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {article.views}</span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link to={`/article/${article.id}`} className="group mb-4 flex gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-gray-800">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-800">
          <ArticleImage
            article={article}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        <div className="flex flex-col justify-center">
          <span className={styles.bg + ' ' + styles.text + ' mb-1 text-xs font-bold uppercase tracking-wider rounded-lg'}>
            {article.category}
          </span>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 transition-colors group-hover:text-ghana-red dark:text-gray-100 dark:group-hover:text-ghana-yellow">
            {article.title}
          </h3>
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
            <Clock className="h-3 w-3" /> <span>{sourceLabel} · {formatArticleDate(article.publishedAt)}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/article/${article.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:border-gray-800 dark:bg-gray-900 dark:hover:shadow-gray-900/50">
      <div className="relative h-52 overflow-hidden bg-gray-200 dark:bg-gray-800">
        <ArticleImage
          article={article}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={styles.bg + ' ' + styles.text + ' px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-lg backdrop-blur-sm shadow-sm'}>
            {article.category}
          </span>
          {isSyndicated && (
            <span className="rounded-lg bg-ghana-red px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Via {article.sourceName}
            </span>
          )}
        </div>
        {article.trending && (
          <span className="absolute right-3 top-3 rounded-lg bg-ghana-yellow px-2.5 py-0.5 text-xs font-bold text-black shadow-sm">
            Trending
          </span>
        )}
      </div>
      <div className="flex flex-grow flex-col p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className={styles.text + ' text-xs font-bold uppercase tracking-wider'}>
            {isSyndicated ? 'Publisher brief' : 'LUTTERME report'}
          </span>
          <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
            <Eye className="h-3 w-3" /> {article.views}
          </div>
        </div>
        <h3 className="mb-2 text-lg font-bold leading-tight text-gray-900 transition-colors group-hover:text-ghana-red dark:text-white dark:group-hover:text-ghana-yellow">
          {article.title}
        </h3>
        <p className="mb-5 flex-grow text-sm text-gray-600 line-clamp-3 dark:text-gray-400">
          {article.excerpt}
        </p>
        <div className="flex items-center justify-between border-t border-gray-50 pt-5 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <span>{sourceLabel}</span>
          <span className="flex items-center gap-1"><Clock className="h-3 w-3 fill-current" /> {rt}</span>
        </div>
      </div>
    </Link>
  );
};

export default NewsCard;
