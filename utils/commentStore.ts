import { Comment } from '../types';
import { isBackendEnabled, submitRemoteComment } from '../services/backendApi';
import { readJSON, writeJSON } from './storage';

const STORAGE_KEY = 'lutterme_comments';

type CommentStore = Record<string, Comment[]>;

const readStore = (): CommentStore => {
  const stored = readJSON<CommentStore>(STORAGE_KEY, {});
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
};

export const getArticleComments = (articleId: string, fallback: Comment[] = []): Comment[] => {
  const comments = readStore()[articleId];
  return Array.isArray(comments) ? comments : fallback;
};

export const saveArticleComments = (articleId: string, comments: Comment[]): void => {
  const store = readStore();
  store[articleId] = comments;
  writeJSON(STORAGE_KEY, store);
};

/**
 * Phase 9 backend delivery: publishes a new reader comment to the backend when
 * a backend base URL is configured. Local saving stays unchanged, so the demo
 * keeps working even when the backend is unreachable.
 */
export const submitArticleComment = async (articleId: string, comment: Comment): Promise<boolean> => {
  if (!isBackendEnabled()) return true;
  const saved = await submitRemoteComment(articleId, comment.text, comment.user);
  return saved;
};

export const getCommentedArticleIds = (userId: string): string[] => {
  const store = readStore();
  return Object.entries(store)
    .filter(([, comments]) =>
      Array.isArray(comments) && comments.some(comment => comment.userId === userId)
    )
    .map(([articleId]) => articleId);
};

export const getCommentCount = (): number => {
  const store = readStore();
  return Object.values(store).reduce(
    (total, comments) => total + (Array.isArray(comments) ? comments.length : 0),
    0
  );
};
