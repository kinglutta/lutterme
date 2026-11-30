import { Article } from '../types';

/**
 * Phase 9 backend delivery: thin REST client for the production LUTTERME API.
 *
 * The API base URL is supplied through a `VITE_*` environment variable so the
 * same static bundle can run against the local demo persistence layer or a
 * hosted backend. When the backend is not configured, or when a request fails,
 * helpers degrade gracefully so the reading experience never leaves the app.
 */

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = typeof rawApiBaseUrl === 'string' ? rawApiBaseUrl.trim().replace(/\/+$/, '') : '';

export const BACKEND_ENDPOINTS = {
  articles: '/api/v1/articles',
  comments: '/api/v1/comments',
  auth: '/api/v1/auth',
} as const;

export const isBackendEnabled = (): boolean => Boolean(API_BASE_URL);

export const getBackendBaseUrl = (): string => API_BASE_URL;

interface BackendRequestResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

const backendRequest = async <T>(path: string, init: RequestInit = {}): Promise<BackendRequestResult<T>> => {
  if (!API_BASE_URL) {
    return { ok: false, status: 0, error: 'Backend not configured' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    });
    const rawBody = await response.text();
    let data: T | undefined;
    if (rawBody) {
      try {
        data = JSON.parse(rawBody) as T;
      } catch (error) {
        console.warn('LUTTERME backend returned malformed JSON:', error);
      }
    }
    if (!response.ok) {
      return { ok: false, status: response.status, error: `Backend responded with status ${response.status}` };
    }
    return { ok: true, status: response.status, data };
  } catch (error) {
    console.warn('LUTTERME backend request failed:', error);
    return { ok: false, status: 0, error: 'Backend unreachable' };
  }
};

/** Reads the published article library from the backend, or null when unavailable. */
export const fetchRemoteArticles = async (category?: string): Promise<Article[] | null> => {
  const suffix = category ? `?category=${encodeURIComponent(category)}` : '';
  const result = await backendRequest<Article[]>(`${BACKEND_ENDPOINTS.articles}${suffix}`);
  if (!result.ok || !result.data) return null;
  return Array.isArray(result.data) ? result.data : [result.data];
};

/** Creates or updates an article record through the backend. */
export const saveRemoteArticle = async (article: Article): Promise<Article | null> => {
  const result = await backendRequest<Article>(`${BACKEND_ENDPOINTS.articles}/${encodeURIComponent(article.id)}`, {
    method: 'PUT',
    body: JSON.stringify(article),
  });
  if (!result.ok || !result.data) return null;
  return result.data;
};

/** Removes an article record through the backend. */
export const deleteRemoteArticle = async (id: string): Promise<boolean> => {
  const result = await backendRequest<{ success?: boolean }>(`${BACKEND_ENDPOINTS.articles}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return result.ok;
};

/** Submits a reader comment through the backend. */
export const submitRemoteComment = async (articleId: string, text: string, authorName: string): Promise<boolean> => {
  const result = await backendRequest<{ success?: boolean }>(BACKEND_ENDPOINTS.comments, {
    method: 'POST',
    body: JSON.stringify({ articleId, text, authorName }),
  });
  return result.ok;
};
