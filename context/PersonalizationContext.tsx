import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { Article, Category } from '../types';
import { useArticles } from './ArticleContext';
import { isBackendEnabled, trackReaderEvent } from '../services/backendApi';
import { readJSON, writeJSON } from '../utils/storage';

interface PersonalizationContextType {
  readingHistory: string[];
  recordArticleView: (articleId: string) => void;
  clearReadingHistory: () => void;
  favoriteCategories: Category[];
  toggleFavoriteCategory: (category: Category) => void;
  clearFavoriteCategories: () => void;
  getForYouArticles: (articles: Article[], limit?: number) => Article[];
  getRecommendedArticles: (current: Article, limit?: number) => Article[];
}

const PersonalizationContext = createContext<PersonalizationContextType | undefined>(undefined);

const READING_HISTORY_KEY = 'lutterme_reading_history';
const FAVORITE_CATEGORIES_KEY = 'lutterme_favorite_categories';

const normalizeText = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const tokenize = (value: string): string[] =>
  normalizeText(value)
    .split(' ')
    .filter(
      token =>
        token.length > 2 &&
        !['the', 'and', 'for', 'with', 'from', 'into', 'over', 'after', 'before', 'about', 'this', 'that', 'shall', 'will', 'were', 'was'].includes(token)
    );

export const PersonalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { publishedArticles } = useArticles();
  const [readingHistory, setReadingHistory] = useState<string[]>(() => {
    const stored = readJSON<unknown>(READING_HISTORY_KEY, []);
    return Array.isArray(stored) ? stored.filter(id => typeof id === 'string') : [];
  });
  const [favoriteCategories, setFavoriteCategories] = useState<Category[]>(() => {
    const stored = readJSON<unknown>(FAVORITE_CATEGORIES_KEY, []);
    const values = Array.isArray(stored) ? stored : [];
    return values.filter(
      (category): category is Category => Object.values(Category).includes(category as Category)
    );
  });

  useEffect(() => {
    writeJSON(READING_HISTORY_KEY, readingHistory);
  }, [readingHistory]);

  useEffect(() => {
    writeJSON(FAVORITE_CATEGORIES_KEY, favoriteCategories);
  }, [favoriteCategories]);

  const recordArticleView = (articleId: string) => {
    setReadingHistory(prev => [articleId, ...prev.filter(id => id !== articleId)].slice(0, 100));
    // Phase 9 analytics delivery: forward reader events to the production
    // backend when configured; the local reading history stays authoritative.
    if (isBackendEnabled()) {
      void trackReaderEvent({
        articleId,
        eventType: 'article-opened',
        occurredAt: new Date().toISOString(),
      });
    }
  };

  const clearReadingHistory = () => setReadingHistory([]);

  const toggleFavoriteCategory = (category: Category) => {
    setFavoriteCategories(prev =>
      prev.includes(category) ? prev.filter(item => item !== category) : [...prev, category]
    );
  };

  const clearFavoriteCategories = () => setFavoriteCategories([]);

  const scoreArticle = (article: Article, current?: Article): number => {
    let score = 0;
    if (current) {
      if (article.category === current.category) score += 4;
      const currentTokens = new Set(tokenize(`${current.title} ${current.excerpt} ${current.content}`));
      const articleTokens = tokenize(`${article.title} ${article.excerpt} ${article.content}`);
      const overlap = articleTokens.filter(token => currentTokens.has(token)).length;
      score += Math.min(3, overlap);
    }
    if (favoriteCategories.includes(article.category)) score += 2;
    score += Math.min(2, (article.views || 0) / 1000);
    return score;
  };

  const getForYouArticles = (articles: Article[], limit = 6): Article[] => {
    const eligible = articles.filter(article => article.status === 'published');
    return eligible
      .map(article => ({ article, score: scoreArticle(article) }))
      .sort((a, b) => b.score - a.score || new Date(b.article.publishedAt).getTime() - new Date(a.article.publishedAt).getTime())
      .slice(0, Math.max(1, limit))
      .map(result => result.article);
  };

  const getRecommendedArticles = (current: Article, limit = 3): Article[] =>
    publishedArticles
      .filter(article => article.id !== current.id && article.status === 'published')
      .map(article => ({ article, score: scoreArticle(article, current) }))
      .sort((a, b) => b.score - a.score || new Date(b.article.publishedAt).getTime() - new Date(a.article.publishedAt).getTime())
      .slice(0, Math.max(1, limit))
      .map(result => result.article);

  const value: PersonalizationContextType = {
    readingHistory,
    recordArticleView,
    clearReadingHistory,
    favoriteCategories,
    toggleFavoriteCategory,
    clearFavoriteCategories,
    getForYouArticles,
    getRecommendedArticles,
  };

  return (
    <PersonalizationContext.Provider value={value}>
      {children}
    </PersonalizationContext.Provider>
  );
};

export const usePersonalization = (): PersonalizationContextType => {
  const context = useContext(PersonalizationContext);
  if (context === undefined) {
    throw new Error('usePersonalization must be used within a PersonalizationProvider');
  }
  return context;
};
