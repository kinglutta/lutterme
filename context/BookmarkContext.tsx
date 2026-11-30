import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { readJSON, writeJSON } from '../utils/storage';

interface BookmarkContextType {
  bookmarks: string[];
  isBookmarked: (articleId: string) => boolean;
  toggleBookmark: (articleId: string) => void;
  getBookmarks: () => string[];
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

const STORAGE_KEY = 'lutterme_bookmarks';

const readBookmarks = (): string[] => {
  const stored = readJSON<unknown>(STORAGE_KEY, []);
  return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : [];
};

export const BookmarkProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [bookmarks, setBookmarks] = useState<string[]>(readBookmarks);

  useEffect(() => {
    writeJSON(STORAGE_KEY, bookmarks);
  }, [bookmarks]);

  const isBookmarked = (articleId: string) => bookmarks.includes(articleId);

  const toggleBookmark = (articleId: string) => {
    setBookmarks(prev =>
      prev.includes(articleId) ? prev.filter(id => id !== articleId) : [...prev, articleId]
    );
  };

  const getBookmarks = () => bookmarks;

  return (
    <BookmarkContext.Provider value={{ bookmarks, isBookmarked, toggleBookmark, getBookmarks }}>
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = () => {
  const context = useContext(BookmarkContext);
  if (context === undefined) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
};
