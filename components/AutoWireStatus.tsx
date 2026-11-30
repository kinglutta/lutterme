import React from 'react';
import { Link } from 'react-router-dom';
import { RadioTower, RefreshCw, ShieldCheck } from 'lucide-react';
import { useArticles } from '../context/ArticleContext';
import { formatArticleDate } from '../utils/dates';

/** Public status strip explaining how credited publisher stories reach LUTTERME. */
const AutoWireStatus: React.FC = () => {
  const { isImporting, lastPublisherImportAt, lastScanSources } = useArticles();

  return (
    <section className="mb-10 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-4 shadow-sm dark:border-emerald-900/60 dark:from-emerald-950/40 dark:via-gray-900 dark:to-amber-950/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <RadioTower className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-200">
                Publisher AutoWire
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                {isImporting ? (
                  <><RefreshCw className="h-3 w-3 animate-spin" /> Scanning</>
                ) : (
                  <><ShieldCheck className="h-3 w-3" /> Credited</>
                )}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
              Ghana and world outlets are scanned automatically and new reports publish instantly with the outlet named and an original-source link.
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {lastPublisherImportAt
                ? `Last scan ${formatArticleDate(new Date(lastPublisherImportAt).toISOString())} · ${lastScanSources}`
                : lastScanSources}
            </p>
          </div>
        </div>
        <Link
          to="/live-news"
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 dark:border-emerald-800 dark:bg-gray-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
        >
          Open live wire <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
};

export default AutoWireStatus;
