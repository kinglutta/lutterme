import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { useApplications } from '../context/ApplicationContext';
import { Navigate, Link } from 'react-router-dom';
import SourceLink from '../components/SourceLink';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  LayoutDashboard,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Users,
  UserPlus,
  RefreshCw,
  Filter,
  ArrowUpDown,
  BarChart3,
  Newspaper,
  CheckCheck,
  Inbox,
} from 'lucide-react';
import {
  Article,
  ArticleStatus,
  ApplicationStatus,
  Category,
  WriterApplication,
} from '../types';
import { formatArticleDate } from '../utils/dates';
import ArticleImage from '../components/ArticleImage';
import { getBackendOpsStatus } from '../services/backendApi';
import {
  SUBSCRIPTION_PLANS,
  AD_SLOTS,
  SPONSOR_CAMPAIGNS,
  getSubscription,
  setSubscription,
  recordAdImpression,
  getAdImpressions,
  isAdFree,
  SubscriptionTier,
} from '../services/subscriptionOperations';
import { usePublisherGrowth } from '../services/publisherGrowth';

type DashboardTab = 'my' | 'pending' | 'published' | 'drafts' | 'all' | 'applications';
type SortKey = 'newest' | 'oldest' | 'views' | 'title';
type SourceFilter = 'all' | 'original' | 'publisher';
type StatTone = 'red' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray';

interface StatCardProps {
  label: string;
  value: number;
  hint: string;
  icon: React.ReactNode;
  tone: StatTone;
  pulse?: boolean;
}

const statToneStyles: Record<StatTone, string> = {
  red: 'bg-red-50 text-ghana-red dark:bg-red-900/20 dark:text-red-300',
  yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300',
  green: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
  purple: 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300',
  gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
};

const StatCard: React.FC<StatCardProps> = ({ label, value, hint, icon, tone, pulse }) => (
  <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
    <div className="flex items-start justify-between gap-2">
      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {label}
      </span>
      <span className={`p-2 rounded-lg ${statToneStyles[tone]}`}>{icon}</span>
    </div>
    <div className="flex items-center gap-2 mt-2">
      <p className="text-2xl font-black text-gray-900 dark:text-white">{value.toLocaleString()}</p>
      {pulse && value > 0 && (
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-500" />
        </span>
      )}
    </div>
    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 truncate">{hint}</p>
  </div>
);

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
  countClass?: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, children, count, countClass }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
      active
        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
        : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
    }`}
  >
    {children}
    {count !== undefined && count > 0 && (
      <span className={`text-[10px] px-1.5 rounded-full text-white ${countClass || 'bg-gray-500'}`}>
        {count}
      </span>
    )}
  </button>
);

const parseDate = (value: string): number => {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
};

const AdminDashboard: React.FC = () => {
  const { user, upgradeToWriter } = useAuth();
  const {
    articles,
    deleteArticle,
    updateArticle,
    importPublisherHeadlines,
    isImporting,
    lastPublisherImportAt,
    lastScanSources,
  } = useArticles();
  const { applications, reviewApplication } = useApplications();

  const isAdmin = user?.role === 'admin';

  const [activeTab, setActiveTab] = useState<DashboardTab>('my');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState<'all' | ArticleStatus>('all');
  const [filterSource, setFilterSource] = useState<SourceFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [selectedApplication, setSelectedApplication] = useState<WriterApplication | null>(null);
  const [applicationFilter, setApplicationFilter] = useState<'pending' | 'reviewed'>('pending');
  const [reviewNotes, setReviewNotes] = useState('');
  const [importMessage, setImportMessage] = useState('');

  const [backendHealth, setBackendHealth] = useState<'checking' | 'up' | 'down'>('checking');
  const [pendingBackendWrites, setPendingBackendWrites] = useState(0);
  const [backendMigrationComplete, setBackendMigrationComplete] = useState<'checking' | true | false>('checking');

  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('free');
  const [adImpressions, setAdImpressions] = useState<Record<string, number>>({});

  const {
    publisherApplications,
    reviewPublisherApplication,
    getPendingPublisherApplications,
    publisherLicenses,
    grantPublisherLicense,
    revokePublisherLicense,
    getActivePublisherLicenses,
    growthEvents,
    recordGrowthEvent,
    getGrowthEventCounts,
  } = usePublisherGrowth();

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    const checkBackendOps = async () => {
      const status = await getBackendOpsStatus();
      if (active) {
        setBackendHealth(status.healthy ? 'up' : 'down');
        setPendingBackendWrites(status.pendingWrites);
        setBackendMigrationComplete(status.migrationComplete ? true : false);
      }
    };
    void checkBackendOps();
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    setSubscriptionTier(getSubscription().tier);
    setAdImpressions(getAdImpressions());
  }, [user?.role]);

  useEffect(() => {
    if (user?.role === 'admin') setActiveTab('pending');
    else if (user?.role === 'writer') setActiveTab('my');
  }, [user?.role]);

  useEffect(() => {
    setSelectedIds(new Set());
  }, [activeTab, searchTerm, filterCategory, filterStatus, filterSource, sortBy]);

  useEffect(() => {
    setSelectedApplication(null);
    setReviewNotes('');
  }, [applicationFilter]);

  const myArticles = useMemo(
    () => articles.filter(article => article.authorId === user?.id),
    [articles, user?.id]
  );

  const pendingApplications = useMemo(
    () => applications.filter(application => application.status === 'pending'),
    [applications]
  );

  const reviewedApplications = useMemo(
    () => applications.filter(application => application.status !== 'pending'),
    [applications]
  );

  const autoPublishedCount = useMemo(
    () => articles.filter(article => article.autoPublished).length,
    [articles]
  );

  const pendingCount = useMemo(
    () => articles.filter(article => article.status === 'pending').length,
    [articles]
  );

  const publishedCount = useMemo(
    () => articles.filter(article => article.status === 'published').length,
    [articles]
  );

  const draftCount = useMemo(
    () => articles.filter(article => article.status === 'draft' || article.status === 'rejected').length,
    [articles]
  );

  const allViews = useMemo(
    () => articles.reduce((total, article) => total + (article.views || 0), 0),
    [articles]
  );

  const myViews = useMemo(
    () => myArticles.reduce((total, article) => total + (article.views || 0), 0),
    [myArticles]
  );

  const baseArticles = useMemo(() => {
    switch (activeTab) {
      case 'my':
        return myArticles;
      case 'pending':
        return isAdmin ? articles.filter(article => article.status === 'pending') : [];
      case 'published':
        return (isAdmin ? articles : myArticles).filter(
          article => article.status === 'published'
        );
      case 'drafts':
        return (isAdmin ? articles : myArticles).filter(
          article => article.status === 'draft' || article.status === 'rejected'
        );
      case 'all':
        return isAdmin ? articles : myArticles;
      default:
        return [];
    }
  }, [activeTab, articles, isAdmin, myArticles]);

  const visibleArticles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = baseArticles.filter(article => {
      const matchesQuery =
        !query ||
        [article.title, article.excerpt, article.author, article.sourceName, article.category]
          .filter(Boolean)
          .some(value => value!.toLowerCase().includes(query));

      const matchesCategory =
        filterCategory === 'All' ||
        article.category.toLowerCase() === filterCategory.toLowerCase();

      const matchesStatus = filterStatus === 'all' || article.status === filterStatus;

      const matchesSource =
        filterSource === 'all' ||
        (filterSource === 'publisher' ? !!article.sourceName : !article.sourceName);

      return matchesQuery && matchesCategory && matchesStatus && matchesSource;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'oldest') return parseDate(a.publishedAt) - parseDate(b.publishedAt);
      return parseDate(b.publishedAt) - parseDate(a.publishedAt);
    });
  }, [baseArticles, filterCategory, filterSource, filterStatus, searchTerm, sortBy]);

  const selectablePending = useMemo(
    () => visibleArticles.filter(article => isAdmin && article.status === 'pending'),
    [visibleArticles, isAdmin]
  );

  const allPendingSelected =
    selectablePending.length > 0 && selectablePending.every(article => selectedIds.has(article.id));

  const applicationList = useMemo(
    () => (applicationFilter === 'pending' ? pendingApplications : reviewedApplications),
    [applicationFilter, pendingApplications, reviewedApplications]
  );

  const hasFilters =
    !!searchTerm || filterCategory !== 'All' || filterStatus !== 'all' ||
    filterSource !== 'all' || sortBy !== 'newest';

  const accraTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Accra',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const handleDelete = useCallback(
    (id: string) => {
      if (window.confirm('Are you sure you want to delete this article?')) deleteArticle(id);
    },
    [deleteArticle]
  );

  const handleApprove = useCallback(
    (article: Article) => {
      if (window.confirm('Approve this article for publication?')) {
        updateArticle({ ...article, status: 'published' });
      }
    },
    [updateArticle]
  );

  const handleReject = useCallback(
    (article: Article) => {
      if (window.confirm('Reject this article? It will remain in the draft workspace.')) {
        updateArticle({ ...article, status: 'rejected' });
      }
    },
    [updateArticle]
  );

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds(
      allPendingSelected ? new Set() : new Set(selectablePending.map(article => article.id))
    );
  }, [allPendingSelected, selectablePending]);

  const handleBulkReview = useCallback(
    (status: ArticleStatus) => {
      const targets = selectablePending.filter(article => selectedIds.has(article.id));
      if (targets.length === 0) return;

      const verb = status === 'published' ? 'Approve' : 'Reject';
      if (!window.confirm(`${verb} ${targets.length} selected headline${targets.length === 1 ? '' : 's'}?`)) {
        return;
      }

      targets.forEach(article => updateArticle({ ...article, status }));
      setSelectedIds(new Set());
    },
    [selectablePending, selectedIds, updateArticle]
  );

  const handleApproveWriter = useCallback(
    (application: WriterApplication) => {
      if (!window.confirm('Approve this writer application?')) return;
      reviewApplication(application.id, 'approved', user?.name || 'Admin', reviewNotes);
      upgradeToWriter(application.userId);
      setSelectedApplication(null);
      setReviewNotes('');
    },
    [reviewApplication, reviewNotes, upgradeToWriter, user?.name]
  );

  const handleRejectWriter = useCallback(
    (application: WriterApplication) => {
      if (!window.confirm('Reject this writer application?')) return;
      reviewApplication(application.id, 'rejected', user?.name || 'Admin', reviewNotes);
      setSelectedApplication(null);
      setReviewNotes('');
    },
    [reviewApplication, reviewNotes, user?.name]
  );

  const handleImport = useCallback(async () => {
    setImportMessage('');
    const added = await importPublisherHeadlines(true);
    setImportMessage(
      added > 0
        ? `${added} new credited headline${added === 1 ? '' : 's'} auto-published.`
        : 'All sources are up to date.'
    );
    if (added > 0) setActiveTab('published');
  }, [importPublisherHeadlines]);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setFilterCategory('All');
    setFilterStatus('all');
    setFilterSource('all');
    setSortBy('newest');
  }, []);

  if (!user) return <Navigate to="/signin" replace />;
  if (user.role === 'writer') return <Navigate to="/writer" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;

  const getStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
            <CheckCircle2 className="w-3 h-3" /> Published
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <FileText className="w-3 h-3" /> Draft
          </span>
        );
    }
  };

  const selectedCount = selectablePending.filter(article => selectedIds.has(article.id)).length;
  const columnCount = isAdmin && activeTab === 'pending' ? 7 : 6;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 sm:p-6 lg:p-10">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-7">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ghana-red">
              <span>LUTTERME</span>
              <span className="text-gray-300 dark:text-gray-600">/</span>
              <span>Editorial workspace</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mt-2">
              <LayoutDashboard className="w-8 h-8 text-ghana-red" />
              {isAdmin ? 'Admin Dashboard' : 'Writer Dashboard'}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Welcome back, {user.name}.{' '}
              {isAdmin
                ? `${pendingCount} headline${pendingCount === 1 ? '' : 's'} are waiting for review.`
                : 'Track your drafts, submissions and published stories.'}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-ghana-red/10 text-ghana-red font-semibold">
                {isAdmin ? 'Administrator' : 'Writer'}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                {accraTime} · Accra
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('pending')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Inbox className="w-4 h-4" /> Review queue
                {pendingCount > 0 && (
                  <span className="bg-yellow-500 text-white text-[10px] px-1.5 rounded-full">
                    {pendingCount}
                  </span>
                )}
              </button>
            )}
            <Link
              to="/admin/editor"
              className="inline-flex items-center gap-2 bg-ghana-black text-white px-5 py-2.5 rounded-lg hover:bg-gray-800 transition-colors font-medium shadow-sm"
            >
              <Plus className="w-5 h-5" /> Write article
            </Link>
          </div>
        </header>

        {/* Overview metrics */}
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
          <StatCard
            label="My articles"
            value={myArticles.length}
            hint={`${myArticles.filter(a => a.status === 'published').length} published`}
            icon={<FileText className="w-4 h-4" />}
            tone="gray"
          />
          {isAdmin && (
            <StatCard
              label="Review queue"
              value={pendingCount}
              hint={`${autoPublishedCount} credited publisher brief${autoPublishedCount === 1 ? '' : 's'} live`}
              icon={<Clock className="w-4 h-4" />}
              tone="yellow"
              pulse
            />
          )}
          <StatCard
            label="Published"
            value={isAdmin ? publishedCount : myArticles.filter(a => a.status === 'published').length}
            hint={isAdmin ? 'Across all sources' : 'Your published stories'}
            icon={<Newspaper className="w-4 h-4" />}
            tone="green"
          />
          <StatCard
            label="Drafts & rejected"
            value={isAdmin ? draftCount : myArticles.filter(a => a.status !== 'published').length}
            hint="Still in the workspace"
            icon={<FileText className="w-4 h-4" />}
            tone="blue"
          />
          {isAdmin && (
            <StatCard
              label="Applications"
              value={pendingApplications.length}
              hint="Writer requests awaiting review"
              icon={<UserPlus className="w-4 h-4" />}
              tone="purple"
              pulse
            />
          )}
          <StatCard
            label="Total views"
            value={isAdmin ? allViews : myViews}
            hint={isAdmin ? 'All published stories' : 'Your stories'}
            icon={<BarChart3 className="w-4 h-4" />}
            tone="red"
          />
        </section>

        {/* Publisher import */}
        {isAdmin && (
          <section className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-blue-900 dark:text-blue-100">Publisher AutoWire</p>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-600 text-white font-bold">
                  {autoPublishedCount} auto-published
                </span>
              </div>
              <p className="text-sm text-blue-800 dark:text-blue-200/80 mt-1">
                Scans 29 Ghana and world RSS feeds, Wikimedia Current Events and 11 Bing News discovery queries every 10 minutes. New reports publish instantly with outlet credit, a generated artwork fallback, and a copyable original-source link.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-blue-700 dark:text-blue-300">
                {lastPublisherImportAt && (
                  <span>Last scan: {formatArticleDate(new Date(lastPublisherImportAt).toISOString())}</span>
                )}
                <span>{lastScanSources}</span>
                {importMessage && <span>{importMessage}</span>}
                {isAdmin && (
                  <span>
                    Backend API:{' '}
                    {backendHealth === 'checking'
                      ? 'Checking…'
                      : backendHealth === 'up'
                        ? 'Operational'
                        : 'Unreachable'}
                    {pendingBackendWrites > 0 && (
                      <span className="text-amber-700 dark:text-amber-300 font-semibold">
                        {' · '}
                        {pendingBackendWrites} offline write{pendingBackendWrites === 1 ? '' : 's'} queued
                      </span>
                    )}
                    {backendMigrationComplete === true && (
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold ml-2">
                        · Backend migration complete
                      </span>
                    )}
                    {backendMigrationComplete === false && (
                      <span className="text-amber-700 dark:text-amber-300 font-semibold ml-2">
                        · Backend migration pending
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleImport}
              disabled={isImporting}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${isImporting ? 'animate-spin' : ''}`} />
              {isImporting ? 'Scanning sources…' : 'Scan all sources'}
            </button>
          </section>
        )}

        {/* Subscription & advertising operations */}
        {isAdmin && (
          <section className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 w-full">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-emerald-900 dark:text-emerald-100">
                    Subscription & advertising ops
                  </p>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold">
                    {subscriptionTier} tier
                  </span>
                </div>
                <p className="text-sm text-emerald-800 dark:text-emerald-200/80 mt-1">
                  Reader plans and ad inventory. Supporter/Premium tiers suppress ads.
                </p>
                <div className="flex flex-wrap gap-x-2 gap-y-1 mt-2">
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSubscription({ tier: plan.id })}
                      disabled={plan.id === subscriptionTier}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border transition-colors ${
                        plan.id === subscriptionTier
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                      }`}
                    >
                      {plan.id.charAt(0).toUpperCase() + plan.id.slice(1)}
                      {plan.priceGhs !== null && ` • GH¢${plan.priceGhs}/mo`}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 w-full lg:w-auto">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Ad impressions</span>
                  <button
                    type="button"
                    onClick={() => recordAdImpression('header-top')}
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Record header impression
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {AD_SLOTS.map((slot) => (
                    <div key={slot.id} className="px-2 py-1 rounded bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-700">
                      <div className="flex justify-between">
                        <span>{slot.label}</span>
                        <span className="font-mono">{adImpressions[slot.id] || 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="w-full lg:w-auto mt-4 lg:mt-0">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                Sponsor campaigns
              </p>
              <div className="flex flex-wrap gap-2">
                {SPONSOR_CAMPAIGNS.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-700"
                  >
                    <span className="text-xs">{campaign.sponsor}</span>
                    {campaign.active && (
                      <span className="text-[10px] px-1 py-0 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Publisher onboarding, licensing & growth analytics */}
        {isAdmin && (
          <section className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 w-full">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-indigo-900 dark:text-indigo-100">
                    Publisher onboarding & growth
                  </p>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-600 text-white font-bold">
                    {getPendingPublisherApplications().length} pending
                  </span>
                </div>
                <p className="text-sm text-indigo-800 dark:text-indigo-200/80 mt-1">
                  Review publisher applications, manage source licences and track reader-growth signals.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs w-full">
                <div className="px-2 py-1.5 rounded bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700">
                  <div className="flex justify-between">
                    <span className="text-indigo-700 dark:text-indigo-400 font-medium">Pending applications</span>
                    <span className="font-mono">{getPendingPublisherApplications().length}</span>
                  </div>
                </div>
                <div className="px-2 py-1.5 rounded bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700">
                  <div className="flex justify-between">
                    <span className="text-indigo-700 dark:text-indigo-400 font-medium">Active licences</span>
                    <span className="font-mono">{getActivePublisherLicenses().length}</span>
                  </div>
                </div>
                <div className="px-2 py-1.5 rounded bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700">
                  <div className="flex justify-between">
                    <span className="text-indigo-700 dark:text-indigo-400 font-medium">Growth events</span>
                    <span className="font-mono">{growthEvents.length}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full lg:w-auto mt-4 lg:mt-0 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => recordGrowthEvent('reader-signup')}
                className="text-xs px-3 py-1 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800"
              >
                Record reader signup
              </button>
              <button
                type="button"
                onClick={() => recordGrowthEvent('article-view')}
                className="text-xs px-3 py-1 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800"
              >
                Record article view
              </button>
              <button
                type="button"
                onClick={() => recordGrowthEvent('app-install')}
                className="text-xs px-3 px-1 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800"
              >
                Record app install
              </button>
            </div>
            <div className="w-full mt-4 lg:mt-0 overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-indigo-200 dark:border-indigo-700">
                    <th className="text-left pb-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      Outlet
                    </th>
                    <th className="text-left pb-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      Status
                    </th>
                    <th className="text-left pb-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      Licence
                    </th>
                    <th className="text-right pb-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {publisherApplications.map(application => {
                    const license = publisherLicenses.find(
                      l => l.feedUrl === application.feedUrl && l.active
                    );
                    return (
                      <tr
                        key={application.id}
                        className="border-b border-indigo-100 dark:border-indigo-800/40"
                      >
                        <td className="py-2">
                          <div className="font-medium">{application.outletName}</div>
                          <div className="text-xs text-indigo-600 dark:text-indigo-400">
                            {application.feedUrl}
                          </div>
                        </td>
                        <td className="py-2">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              application.status === 'pending'
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                                : application.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'
                            }`}
                          >
                            {application.status}
                          </span>
                        </td>
                        <td className="py-2">
                          {license ? (
                            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              {license.licenseType}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400 dark:text-gray-500">None</span>
                          )}
                        </td>
                        <td className="py-2 text-right">
                          {application.status === 'pending' ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  reviewPublisherApplication(application.id, 'approved', 'admin', 'Approved')
                                }
                                className="text-[10px] px-2 py-0.5 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  reviewPublisherApplication(application.id, 'rejected', 'admin', 'Not a fit')
                                }
                                className="ml-1 text-[10px] px-2 py-0.5 rounded bg-rose-600 text-white hover:bg-rose-700"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {application.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {publisherApplications.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-xs text-gray-400 dark:text-gray-500">
                        No publisher applications yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tabs */}
        <nav className="flex flex-wrap gap-1 bg-gray-200 dark:bg-gray-800 p-1 rounded-lg mb-5 w-fit max-w-full">
          <TabButton active={activeTab === 'my'} onClick={() => setActiveTab('my')}>
            My Articles
          </TabButton>
          {isAdmin && (
            <TabButton
              active={activeTab === 'pending'}
              onClick={() => setActiveTab('pending')}
              count={pendingCount}
              countClass="bg-yellow-500"
            >
              Review queue
            </TabButton>
          )}
          <TabButton active={activeTab === 'published'} onClick={() => setActiveTab('published')}>
            Published
          </TabButton>
          <TabButton active={activeTab === 'drafts'} onClick={() => setActiveTab('drafts')}>
            Drafts
          </TabButton>
          {isAdmin && (
            <TabButton active={activeTab === 'all'} onClick={() => setActiveTab('all')}>
              All articles
            </TabButton>
          )}
          {isAdmin && (
            <TabButton
              active={activeTab === 'applications'}
              onClick={() => setActiveTab('applications')}
              count={pendingApplications.length}
              countClass="bg-purple-500"
            >
              <span className="inline-flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" /> Applications
              </span>
            </TabButton>
          )}
        </nav>

        {/* Applications panel */}
        {activeTab === 'applications' && isAdmin && (
          <section className="mb-6">
            {selectedApplication ? (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedApplication(null);
                      setReviewNotes('');
                    }}
                    className="text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
                  >
                    &larr; Back to applications
                  </button>
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-600 dark:text-purple-300 font-bold text-xl">
                      {selectedApplication.userName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {selectedApplication.userName}
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400 break-all">
                        {selectedApplication.userEmail}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Applied: {selectedApplication.submittedAt}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Why do you want to write for LUTTERME?
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      {selectedApplication.motivation}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Writing experience
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      {selectedApplication.experience}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Sample topics
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      {selectedApplication.sampleTopics}
                    </p>
                  </div>

                  {selectedApplication.status !== 'pending' && (
                    <div className="rounded-lg bg-gray-50 dark:bg-gray-800 p-4 text-sm">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedApplication.status === 'approved' ? 'Approved' : 'Rejected'}
                        {selectedApplication.reviewedBy ? ` by ${selectedApplication.reviewedBy}` : ''}
                      </p>
                      {selectedApplication.reviewedAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          Reviewed: {selectedApplication.reviewedAt}
                        </p>
                      )}
                      {selectedApplication.reviewNotes && (
                        <p className="text-gray-600 dark:text-gray-300 mt-2">
                          {selectedApplication.reviewNotes}
                        </p>
                      )}
                    </div>
                  )}

                  {selectedApplication.status === 'pending' && (
                    <>
                      <div>
                        <label className="font-semibold text-gray-900 dark:text-white mb-2 block">
                          Review notes (optional)
                        </label>
                        <textarea
                          value={reviewNotes}
                          onChange={e => setReviewNotes(e.target.value)}
                          placeholder="Add notes for the applicant..."
                          className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm"
                          rows={3}
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => handleApproveWriter(selectedApplication)}
                          className="flex-1 inline-flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                        >
                          <CheckCircle2 className="w-5 h-5" /> Approve writer
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectWriter(selectedApplication)}
                          className="flex-1 inline-flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                        >
                          <XCircle className="w-5 h-5" /> Reject application
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                    {(['pending', 'reviewed'] as const).map(value => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setApplicationFilter(value)}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                          applicationFilter === value
                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                            : 'text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {value}
                        <span className="ml-1.5 text-[10px]">
                          ({value === 'pending' ? pendingApplications.length : reviewedApplications.length})
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400">Select an application to review or view notes.</p>
                </div>

                {applicationList.length > 0 ? (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {applicationList.map(application => (
                      <button
                        key={application.id}
                        type="button"
                        onClick={() => setSelectedApplication(application)}
                        className="w-full text-left p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-11 h-11 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-600 dark:text-purple-300 font-bold shrink-0">
                              {application.userName.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-gray-900 dark:text-white truncate">
                                {application.userName}
                              </h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                {application.userEmail}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                                application.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                                  : application.status === 'approved'
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                              }`}
                            >
                              {application.status === 'pending' && <Clock className="w-3 h-3" />}
                              {application.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                              {application.status === 'rejected' && <XCircle className="w-3 h-3" />}
                              {application.status}
                            </span>
                            <p className="text-xs text-gray-400 mt-1">{application.submittedAt}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 line-clamp-2">
                          {application.motivation}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {applicationFilter === 'pending'
                        ? 'No pending applications'
                        : 'No reviewed applications'}
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      {applicationFilter === 'pending'
                        ? 'New writer requests will appear here.'
                        : 'Reviewed requests will be kept here for reference.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Article workspace */}
        {activeTab !== 'applications' && (
          <section>
            {/* Filters */}
            <div className="bg-white dark:bg-gray-900 p-4 rounded-t-xl border border-gray-200 dark:border-gray-800 border-b-0 flex flex-col xl:flex-row gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search title, author, source…"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red text-sm"
                />
              </div>

              <select
                aria-label="Filter by category"
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="w-full xl:w-40 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red text-sm"
              >
                <option value="All">All categories</option>
                {Object.values(Category).map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value as 'all' | ArticleStatus)}
                className="w-full xl:w-40 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red text-sm"
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="pending">Pending</option>
                <option value="draft">Draft</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                aria-label="Filter by source"
                value={filterSource}
                onChange={e => setFilterSource(e.target.value as SourceFilter)}
                className="w-full xl:w-44 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red text-sm"
              >
                <option value="all">All sources</option>
                <option value="original">LUTTERME originals</option>
                <option value="publisher">Publisher briefs</option>
              </select>

              <select
                aria-label="Sort articles"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortKey)}
                className="w-full xl:w-40 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red text-sm"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="views">Most viewed</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>

            <div className="bg-white dark:bg-gray-900 border-x border-t border-gray-200 dark:border-gray-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" />
                Showing {visibleArticles.length} of {baseArticles.length} articles
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-semibold text-ghana-red hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Bulk review bar */}
            {isAdmin && activeTab === 'pending' && selectedCount > 0 && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-x border-t border-yellow-200 dark:border-yellow-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-yellow-900 dark:text-yellow-200">
                  {selectedCount} headline{selectedCount === 1 ? '' : 's'} selected
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleBulkReview('published')}
                    className="inline-flex items-center gap-1.5 bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-700"
                  >
                    <CheckCheck className="w-4 h-4" /> Approve selected
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkReview('rejected')}
                    className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-700"
                  >
                    <XCircle className="w-4 h-4" /> Reject selected
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-800"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Table */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-b-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs uppercase tracking-wider">
                      {isAdmin && activeTab === 'pending' && (
                        <th className="w-10 px-4 py-4">
                          <input
                            type="checkbox"
                            checked={allPendingSelected}
                            onChange={toggleSelectAll}
                            aria-label="Select all pending headlines"
                            className="w-4 h-4 accent-ghana-red"
                            disabled={selectablePending.length === 0}
                          />
                        </th>
                      )}
                      <th className="px-6 py-4 font-semibold">Article</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Author / source</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {visibleArticles.length > 0 ? (
                      visibleArticles.map(article => (
                        <tr
                          key={article.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                        >
                          {isAdmin && activeTab === 'pending' && (
                            <td className="px-4 py-4">
                              <input
                                type="checkbox"
                                checked={selectedIds.has(article.id)}
                                onChange={() => toggleSelect(article.id)}
                                aria-label={`Select ${article.title}`}
                                className="w-4 h-4 accent-ghana-red"
                              />
                            </td>
                          )}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-800 flex-shrink-0 overflow-hidden">
                                <ArticleImage article={article} alt="" className="h-full w-full object-cover" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1 max-w-xs">
                                  {article.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  {article.trending && (
                                    <span className="text-[10px] bg-ghana-yellow px-1.5 py-0.5 rounded font-bold text-black">
                                      TRENDING
                                    </span>
                                  )}
                                  {article.sourceName && (
                                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold">
                                      Via {article.sourceName}
                                    </span>
                                  )}
                                  <span className="text-xs text-gray-500">
                                    {(article.views || 0).toLocaleString()} views
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">{getStatusBadge(article.status)}</td>
                          <td className="px-6 py-4">
                            <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                              {article.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="font-medium text-gray-800 dark:text-gray-200">
                              {article.author}
                            </div>
                            {article.sourceUrl && (
                              <SourceLink
                                url={article.sourceUrl}
                                label="Original"
                                className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline mt-0.5"
                              />
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                            {formatArticleDate(article.publishedAt)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1">
                              <Link
                                to={`/article/${article.id}`}
                                className="p-2 text-gray-400 hover:text-blue-500 transition-colors rounded"
                                title="View article"
                                aria-label={`View ${article.title}`}
                              >
                                <Eye className="w-4 h-4" />
                              </Link>

                              {isAdmin && article.status === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApprove(article)}
                                    className="p-2 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                                    title="Approve and publish"
                                    aria-label={`Approve ${article.title}`}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleReject(article)}
                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                    title="Reject headline"
                                    aria-label={`Reject ${article.title}`}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                </>
                              )}

                              {(isAdmin || user.id === article.authorId) && (
                                <Link
                                  to={`/admin/editor/${article.id}`}
                                  className="p-2 text-gray-400 hover:text-green-500 transition-colors rounded"
                                  title="Edit article"
                                  aria-label={`Edit ${article.title}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Link>
                              )}

                              {(isAdmin || user.id === article.authorId) && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(article.id)}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors rounded"
                                  title="Delete article"
                                  aria-label={`Delete ${article.title}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={columnCount}
                          className="px-6 py-14 text-center text-gray-500 dark:text-gray-400"
                        >
                          <ArrowUpDown className="w-8 h-8 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                          <p className="font-semibold">No articles found</p>
                          <p className="text-sm mt-1">Try a different tab or clear the filters.</p>
                          {hasFilters && (
                            <button
                              type="button"
                              onClick={clearFilters}
                              className="mt-4 text-sm font-semibold text-ghana-red hover:underline"
                            >
                              Clear filters
                            </button>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
