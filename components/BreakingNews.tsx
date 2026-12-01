import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  List,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { fetchBreakingNews, NewsAPIArticle } from '../services/newsApiService';
import { sendPushNotification } from '../services/pushNotifications';

type TickerStatus = 'loading' | 'ready' | 'unavailable';

/** Seconds each headline stays on screen. Deliberately slow enough to read. */
const READ_SECONDS = 9;
const TICK_MS = 100;

const BreakingNews: React.FC = () => {
  const [items, setItems] = useState<NewsAPIArticle[]>([]);
  const [status, setStatus] = useState<TickerStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const notifiedBreakingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    setStatus('loading');

    fetchBreakingNews()
      .then(articles => {
        if (!active) return;
        setItems(articles);
        setStatus(articles.length > 0 ? 'ready' : 'unavailable');
        setIndex(0);
        setElapsed(0);
      })
      .catch(error => {
        if (!active) return;
        console.warn('Could not load breaking news:', error);
        setStatus('unavailable');
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  // Phase 9 push delivery: alert subscribers once per breaking story that is
  // surfaced by the breaking ticker. The push service no-ops when unsupported.
  useEffect(() => {
    if (status !== 'ready' || items.length === 0) return;

    items.forEach(item => {
      const key = `${item.sourceName || 'bing'}-${item.id}`;
      if (notifiedBreakingRef.current.has(key)) return;
      notifiedBreakingRef.current.add(key);
      void sendPushNotification({
        title: `Breaking: ${item.title}`,
        body: `Breaking news via ${item.sourceName || 'Bing News'}`,
        url: `/article/${item.id}`,
      });
    });
  }, [items, status]);

  const isPaused =
    userPaused || hoverPaused || focusPaused || status !== 'ready' || items.length < 2;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setElapsed(current => current + TICK_MS / 1000);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, items.length]);

  const moveTo = useCallback(
    (nextIndex: number) => {
      if (items.length === 0) return;
      setIndex(((nextIndex % items.length) + items.length) % items.length);
      setElapsed(0);
    },
    [items.length]
  );

  useEffect(() => {
    if (elapsed < READ_SECONDS) return;
    moveTo(index + 1);
  }, [elapsed, index, moveTo]);

  const current = items[index];
  const progress = Math.min(100, (elapsed / READ_SECONDS) * 100);
  const sourceLabel = useMemo(() => current?.sourceName || 'Bing News', [current]);

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocusPaused(false);
    }
  };

  return (
    <div
      className="relative z-40 bg-gradient-to-r from-ghana-red via-red-700 to-ghana-red text-white shadow-sm scan-line"
      role="region"
      aria-label="Breaking news headlines"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={handleBlur}
    >
      <div className="container mx-auto px-4 py-2 flex items-center gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em]">
            <AlertCircle className="w-3.5 h-3.5" /> Breaking
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-white/80">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ghana-yellow opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-ghana-yellow" />
            </span>
            Live
          </span>
        </div>

        <div className="min-w-0 flex-1">
          {status === 'ready' && current ? (
            <div key={current.id} className="headline-enter flex items-center gap-2 min-w-0">
              <Link
                to={`/article/${current.id}`}
                state={{ article: current }}
                className="truncate text-[13px] sm:text-sm font-medium text-white hover:text-ghana-yellow transition-colors focus:outline-none"
                title={`${current.title} — read in LUTTERME`}
              >
                {current.title}
              </Link>
              <span className="hidden md:inline text-[11px] text-white/70 shrink-0">
                via {sourceLabel}
              </span>
            </div>
          ) : (
            <span className="text-[13px] sm:text-sm text-white/90">
              {status === 'loading'
                ? 'Loading headlines…'
                : 'Headlines are temporarily unavailable.'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {status === 'unavailable' && (
            <button
              type="button"
              onClick={() => setAttempt(value => value + 1)}
              className="text-[11px] font-semibold underline underline-offset-2 hover:text-ghana-yellow"
            >
              Retry
            </button>
          )}

          {status === 'ready' && items.length > 1 && (
            <>
              <span className="hidden sm:inline text-[11px] font-semibold tabular-nums text-white/80 mr-1">
                {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => moveTo(index - 1)}
                className="p-1.5 rounded hover:bg-white/15 transition-colors"
                aria-label="Previous headline"
                title="Previous headline"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setUserPaused(value => !value)}
                className="p-1.5 rounded hover:bg-white/15 transition-colors"
                aria-label={userPaused ? 'Resume headline rotation' : 'Pause headline rotation'}
                aria-pressed={userPaused}
                title={userPaused ? 'Resume rotation' : 'Pause rotation'}
              >
                {userPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => moveTo(index + 1)}
                className="p-1.5 rounded hover:bg-white/15 transition-colors"
                aria-label="Next headline"
                title="Next headline"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setExpanded(value => !value)}
            className="p-1.5 rounded hover:bg-white/15 transition-colors"
            aria-label={expanded ? 'Hide all headlines' : 'Show all headlines'}
            aria-expanded={expanded}
            title={expanded ? 'Hide all headlines' : 'All headlines'}
          >
            {expanded ? <X className="w-4 h-4" /> : <List className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {status === 'ready' && !isPaused && (
        <div
          className="ticker-progress absolute bottom-0 left-0 h-0.5 bg-ghana-yellow"
          style={{ width: `${progress}%` }}
          aria-hidden="true"
        />
      )}

      {expanded && status === 'ready' && (
        <div className="absolute left-0 right-0 top-full z-50 border-t border-white/20 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 shadow-xl">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="text-xs font-black uppercase tracking-[0.14em] text-ghana-red">
                All headlines
              </h2>
              <span className="text-[11px] text-gray-500 dark:text-gray-400">
                {items.length} stories · via Bing News
              </span>
            </div>
            <ol className="grid gap-2 md:grid-cols-2">
              {items.map((item, itemIndex) => (
                <li key={item.id}>
                  <Link
                    to={`/article/${item.id}`}
                    state={{ article: item }}
                    className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                      itemIndex === index ? 'bg-red-50 dark:bg-red-900/20 font-semibold' : ''
                    }`}
                  >
                    <span className="text-xs font-bold text-ghana-red mt-0.5">
                      {String(itemIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 leading-snug">{item.title}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};

export default BreakingNews;
