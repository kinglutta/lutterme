import { Article } from '../types';

/**
 * Phase 9 backend delivery: thin REST client for the production LUTTERME API,
 * including a small offline write queue.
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
  analytics: '/api/v1/analytics',
  health: '/api/v1/health',
} as const;

export const isBackendEnabled = (): boolean => Boolean(API_BASE_URL);

export const getBackendBaseUrl = (): string => API_BASE_URL;

interface BackendRequestResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

/** Phase 10 backend operations: bounded request timeout so health checks never hang. */
const BACKEND_TIMEOUT_MS = 8000;

const backendRequest = async <T>(path: string, init: RequestInit = {}): Promise<BackendRequestResult<T>> => {
  if (!API_BASE_URL) {
    return { ok: false, status: 0, error: 'Backend not configured' };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
      signal: controller.signal,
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
  } finally {
    window.clearTimeout(timeoutId);
  }
};

type PendingBackendWrite =
  | { type: 'article-save'; article: Article }
  | { type: 'article-delete'; id: string }
  | { type: 'comment'; articleId: string; text: string; authorName: string };

/** Writes that could not reach the backend, waiting to be flushed later. */
const pendingWrites: PendingBackendWrite[] = [];

const runTask = async <T>(
  task: () => Promise<T>,
  pending: PendingBackendWrite,
  succeeded: (result: T) => boolean,
): Promise<T> => {
  const result = await task();
  const index = pendingWrites.indexOf(pending);
  if (succeeded(result)) {
    if (index >= 0) pendingWrites.splice(index, 1);
    return result;
  }
  pendingWrites.push(pending);
  return result;
};

export const saveRemoteArticle = async (article: Article): Promise<Article | null> => {
  const result = await runTask(
    () =>
      backendRequest<Article>(`${BACKEND_ENDPOINTS.articles}/${encodeURIComponent(article.id)}`, {
        method: 'PUT',
        body: JSON.stringify(article),
      }),
    { type: 'article-save', article },
    result => result.ok,
  );
  return result.ok ? result.data ?? null : null;
};

export const deleteRemoteArticle = async (id: string): Promise<boolean> => {
  const result = await runTask(
    () => backendRequest<{ success?: boolean }>(`${BACKEND_ENDPOINTS.articles}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    { type: 'article-delete', id },
    result => result.ok,
  );
  return result.ok;
};

export const submitRemoteComment = async (articleId: string, text: string, authorName: string): Promise<boolean> => {
  const result = await runTask(
    () =>
      backendRequest<{ success?: boolean }>(BACKEND_ENDPOINTS.comments, {
        method: 'POST',
        body: JSON.stringify({ articleId, text, authorName }),
      }),
    { type: 'comment', articleId, text, authorName },
    result => result.ok,
  );
  return result.ok;
};

export interface ReaderAnalyticsEvent {
  articleId: string;
  eventType: 'article-opened' | 'article-completed';
  occurredAt: string;
}

/** Phase 9 analytics delivery: forwards reader events to the production backend. */
export const trackReaderEvent = async (event: ReaderAnalyticsEvent): Promise<boolean> => {
  const result = await backendRequest<{ success?: boolean }>(BACKEND_ENDPOINTS.analytics, {
    method: 'POST',
    body: JSON.stringify(event),
  });
  return result.ok;
};

const executePendingWrite = async (write: PendingBackendWrite): Promise<boolean> => {
  switch (write.type) {
    case 'article-save': {
      const result = await backendRequest<Article>(
        `${BACKEND_ENDPOINTS.articles}/${encodeURIComponent(write.article.id)}`,
        { method: 'PUT', body: JSON.stringify(write.article) },
      );
      return result.ok;
    }
    case 'article-delete': {
      const result = await backendRequest<{ success?: boolean }>(
        `${BACKEND_ENDPOINTS.articles}/${encodeURIComponent(write.id)}`,
        { method: 'DELETE' },
      );
      return result.ok;
    }
    case 'comment': {
      const result = await backendRequest<{ success?: boolean }>(BACKEND_ENDPOINTS.comments, {
        method: 'POST',
        body: JSON.stringify({ articleId: write.articleId, text: write.text, authorName: write.authorName }),
      });
      return result.ok;
    }
  }
};

/**
 * Phase 9 offline delivery: replays queued backend writes that previously failed.
 * Returns how many writes were recovered.
 */
export const flushPendingBackendWrites = async (): Promise<number> => {
  const pending = pendingWrites.splice(0, pendingWrites.length);
  let recovered = 0;
  for (const write of pending) {
    const ok = await executePendingWrite(write);
    if (ok) recovered += 1;
    else pendingWrites.push(write);
  }
  return recovered;
};

/** Phase 10 backend ops: number of writes currently queued for offline recovery. */
export const getPendingBackendWriteCount = (): number => pendingWrites.length;

/** Phase 10 backend operations: unified ops status used by the admin dashboard. */
export interface BackendOpsStatus {
  enabled: boolean;
  healthy: boolean;
  pendingWrites: number;
  migrationComplete: boolean;
}

/** Phase 10 backend operations: combined liveness + queue + migration status probe. */
export const getBackendOpsStatus = async (): Promise<BackendOpsStatus> => {
  const enabled = isBackendEnabled();
  const healthy = enabled ? await checkBackendHealth() : false;
  const pendingWrites = getPendingBackendWriteCount();
  // Migration is considered complete once the backend is healthy and no writes are stranded.
  const migrationComplete = enabled && healthy && pendingWrites === 0;
  return { enabled, healthy, pendingWrites, migrationComplete };
};

/** Phase 10 backend operations: liveness probe for the production API. */
export const checkBackendHealth = async (): Promise<boolean> => {
  const result = await backendRequest<{ status?: string }>(BACKEND_ENDPOINTS.health);
  return result.ok;
};

/** Reads the published article library from the backend, or null when unavailable. */
export const fetchRemoteArticles = async (category?: string): Promise<Article[] | null> => {
  const suffix = category ? `?category=${encodeURIComponent(category)}` : '';
  const result = await backendRequest<Article[]>(`${BACKEND_ENDPOINTS.articles}${suffix}`);
  if (!result.ok || !result.data) return null;
  return Array.isArray(result.data) ? result.data : [result.data];
};
