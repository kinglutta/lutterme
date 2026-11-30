import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { Article, ArticleStatus, Category } from '../types';
import { formatArticleDate } from '../utils/dates';
import ArticleImage from '../components/ArticleImage';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit,
  Eye,
  FileText,
  Filter,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  Newspaper,
  PenTool,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  XCircle,
} from 'lucide-react';

type WriterTab = 'overview' | 'articles' | 'performance';
type SortKey = 'newest' | 'oldest' | 'views' | 'title';
type Tone = 'gray' | 'yellow' | 'green' | 'red' | 'blue' | 'purple';

const toneStyles: Record<Tone, string> = {
  gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

const parseDate = (value: string): number => {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
};

const statusLabel: Record<ArticleStatus, string> = {
  published: 'Published',
  pending: 'In review',
  draft: 'Draft',
  rejected: 'Needs revision',
};

const StatusBadge: React.FC<{ status: ArticleStatus }> = ({ status }) => {
  const icons: Record<ArticleStatus, React.ReactNode> = {
    published: <CheckCircle2 className="w-3 h-3" />,
    pending: <Clock className="w-3 h-3" />,
    draft: <FileText className="w-3 h-3" />,
    rejected: <AlertCircle className="w-3 h-3" />,
  };
  const tones: Record<ArticleStatus, Tone> = {
    published: 'green',
    pending: 'yellow',
    draft: 'gray',
    rejected: 'red',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${toneStyles[tones[status]]}`}>
      {icons[status]} {statusLabel[status]}
    </span>
  );
};

interface StatCardProps {
  label: string;
  value: number | string;
  hint: string;
  icon: React.ReactNode;
  tone: Tone;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, hint, icon, tone, onClick }) => {
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {label}
        </span>
        <span className={`p-2 rounded-lg ${toneStyles[tone]}`}>{icon}</span>
      </div>
      <p className="text-2xl font-black text-gray-900 dark:text-white mt-2">{value}</p>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 truncate">{hint}</p>
    </>
  );

  if (!onClick) {
    return <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm hover:border-ghana-red/50 hover:shadow-md transition-all"
    >
      {content}
    </button>
  );
};

const WriterDashboard: React.FC = () => {
  const { user } = useAuth();
  const { articles, updateArticle, deleteArticle } = useArticles();
  const [activeTab, setActiveTab] = useState<WriterTab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | ArticleStatus>('all');
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setSelectedIds(new Set());
  }, [activeTab, searchTerm, filterStatus, filterCategory, sortBy]);

  const myArticles = useMemo(
    () => articles.filter(article => article.authorId === user?.id),
    [articles, user?.id]
  );

  const counts = useMemo(
    () => ({
      published: myArticles.filter(a => a.status === 'published').length,
      pending: myArticles.filter(a => a.status === 'pending').length,
      draft: myArticles.filter(a => a.status === 'draft').length,
      rejected: myArticles.filter(a => a.status === 'rejected').length,
    }),
    [myArticles]
  );

  const totalViews = useMemo(
    () => myArticles.reduce((sum, article) => sum + (article.views || 0), 0),
    [myArticles]
  );

  const topArticle = useMemo(
    () => [...myArticles].sort((a, b) => (b.views || 0) - (a.views || 0))[0],
    [myArticles]
  );

  const recentArticles = useMemo(
    () => [...myArticles].sort((a, b) => parseDate(b.publishedAt) - parseDate(a.publishedAt)).slice(0, 5),
    [myArticles]
  );

  const categoryStats = useMemo(() => {
    const map = new Map<string, { count: number; views: number }>();
    myArticles.forEach(article => {
      const current = map.get(article.category) || { count: 0, views: 0 };
      map.set(article.category, {
        count: current.count + 1,
        views: current.views + (article.views || 0),
      });
    });
    return [...map.entries()].sort((a, b) => b[1].views - a[1].views);
  }, [myArticles]);

  const maxViews = useMemo(
    () => Math.max(1, ...myArticles.map(article => article.views || 0)),
    [myArticles]
  );

  const visibleArticles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filtered = myArticles.filter(article => {
      const matchesQuery =
        !query ||
        [article.title, article.excerpt, article.category, article.author, article.sourceName]
          .filter(Boolean)
          .some(value => value!.toLowerCase().includes(query));
      const matchesStatus = filterStatus === 'all' || article.status === filterStatus;
      const matchesCategory =
        filterCategory === 'All' || article.category.toLowerCase() === filterCategory.toLowerCase();
      return matchesQuery && matchesStatus && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'oldest') return parseDate(a.publishedAt) - parseDate(b.publishedAt);
      return parseDate(b.publishedAt) - parseDate(a.publishedAt);
    });
  }, [myArticles, searchTerm, filterStatus, filterCategory, sortBy]);

  const selectableArticles = useMemo(
    () => visibleArticles.filter(a => a.status === 'draft' || a.status === 'rejected'),
    [visibleArticles]
  );
  const allSelected =
    selectableArticles.length > 0 && selectableArticles.every(a => selectedIds.has(a.id));

  const hasFilters = !!searchTerm || filterStatus !== 'all' || filterCategory !== 'All' || sortBy !== 'newest';

  const accraTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Accra',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const goToArticles = useCallback((status?: ArticleStatus) => {
    if (status) setFilterStatus(status);
    else setFilterStatus('all');
    setActiveTab('articles');
  }, []);

  const handleSubmitForReview = useCallback(
    (article: Article) => {
      if (!window.confirm(`Submit "${article.title}" for editorial review?`)) return;
      updateArticle({ ...article, status: 'pending' });
    },
    [updateArticle]
  );

  const handleBulkSubmit = useCallback(() => {
    const targets = selectableArticles.filter(article => selectedIds.has(article.id));
    if (targets.length === 0) return;
    if (!window.confirm(`Submit ${targets.length} article${targets.length === 1 ? '' : 's'} for review?`)) return;
    targets.forEach(article => updateArticle({ ...article, status: 'pending' }));
    setSelectedIds(new Set());
  }, [selectableArticles, selectedIds, updateArticle]);

  const handleDelete = useCallback(
    (id: string) => {
      if (window.confirm('Delete this article permanently?')) deleteArticle(id);
    },
    [deleteArticle]
  );

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterCategory('All');
    setSortBy('newest');
  }, []);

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
      allSelected ? new Set() : new Set(selectableArticles.map(article => article.id))
    );
  }, [allSelected, selectableArticles]);

  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== 'writer') {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/apply-writer'} replace />;
  }

  const selectedCount = selectableArticles.filter(a => selectedIds.has(a.id)).length;

  const tabs: Array<{ id: WriterTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'articles', label: 'My articles', icon: <FileText className="w-4 h-4" /> },
    { id: 'performance', label: 'Performance', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 sm:p-6 lg:p-10">
      <div className="container mx-auto max-w-7xl">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-7">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ghana-red">
              <span>LUTTERME</span>
              <span className="text-gray-300 dark:text-gray-600">/</span>
              <span>Writer workspace</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mt-2">
              <PenTool className="w-8 h-8 text-ghana-red" />
              Writer&apos;s Desk
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Welcome back, {user.name}. Draft, submit and track your stories in one place.
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-semibold">
                Writer / Editor
              </span>
              <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                {accraTime} · Accra
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/submit-story"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Inbox className="w-4 h-4" /> Submit a tip
            </Link>
            <Link
              to="/admin/editor"
              className="inline-flex items-center gap-2 bg-ghana-black text-white px-5 py-2.5 rounded-lg hover:bg-gray-800 transition-colors font-medium shadow-sm"
            >
              <Plus className="w-5 h-5" /> Write article
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
          <StatCard
            label="My articles"
            value={myArticles.length}
            hint="All stories in your workspace"
            icon={<FileText className="w-4 h-4" />}
            tone="gray"
            onClick={() => goToArticles()}
          />
          <StatCard
            label="Published"
            value={counts.published}
            hint="Live on LUTTERME"
            icon={<Newspaper className="w-4 h-4" />}
            tone="green"
            onClick={() => goToArticles('published')}
          />
          <StatCard
            label="In review"
            value={counts.pending}
            hint="Waiting for editor approval"
            icon={<Clock className="w-4 h-4" />}
            tone="yellow"
            onClick={() => goToArticles('pending')}
          />
          <StatCard
            label="Drafts"
            value={counts.draft}
            hint="Ready to continue"
            icon={<PenTool className="w-4 h-4" />}
            tone="blue"
            onClick={() => goToArticles('draft')}
          />
          <StatCard
            label="Needs revision"
            value={counts.rejected}
            hint="Rejected — revise and resubmit"
            icon={<AlertCircle className="w-4 h-4" />}
            tone="red"
            onClick={() => goToArticles('rejected')}
          />
          <StatCard
            label="Total views"
            value={totalViews.toLocaleString()}
            hint={topArticle ? `Top: ${topArticle.title.slice(0, 24)}…` : 'No views yet'}
            icon={<BarChart3 className="w-4 h-4" />}
            tone="purple"
            onClick={() => setActiveTab('performance')}
          />
        </section>

        <nav className="flex flex-wrap gap-1 bg-gray-200 dark:bg-gray-800 p-1 rounded-lg mb-5 w-fit max-w-full">
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-ghana-red" /> Editorial pipeline
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Click a stage to open the filtered article list.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {([
                  { status: 'draft' as const, label: 'Draft', icon: <PenTool className="w-4 h-4" /> },
                  { status: 'pending' as const, label: 'In review', icon: <Clock className="w-4 h-4" /> },
                  { status: 'published' as const, label: 'Published', icon: <CheckCircle2 className="w-4 h-4" /> },
                  { status: 'rejected' as const, label: 'Needs revision', icon: <XCircle className="w-4 h-4" /> },
                ]).map((stage, index) => (
                  <React.Fragment key={stage.status}>
                    <button
                      type="button"
                      onClick={() => goToArticles(stage.status)}
                      className="text-left p-4 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-ghana-red/50 transition-colors"
                    >
                      <span className={`inline-flex p-2 rounded-lg ${toneStyles[['blue','yellow','green','red'][index] as Tone]}`}>
                        {stage.icon}
                      </span>
                      <p className="text-2xl font-black text-gray-900 dark:text-white mt-3">{counts[stage.status]}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{stage.label}</p>
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </section>

            <div className="grid lg:grid-cols-3 gap-6">
              <section className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-ghana-red" /> Continue writing
                  </h2>
                  <button type="button" onClick={() => goToArticles()} className="text-sm font-semibold text-ghana-red hover:underline">
                    View all
                  </button>
                </div>
                {myArticles.filter(a => a.status === 'draft' || a.status === 'rejected').length > 0 ? (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {myArticles
                      .filter(a => a.status === 'draft' || a.status === 'rejected')
                      .slice(0, 4)
                      .map(article => (
                        <div key={article.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{article.title}</h3>
                            <div className="flex items-center gap-2 mt-1.5">
                              <StatusBadge status={article.status} />
                              <span className="text-xs text-gray-400">{formatArticleDate(article.publishedAt)}</span>
                            </div>
                          </div>
                          <Link
                            to={`/admin/editor/${article.id}`}
                            className="inline-flex items-center gap-1 text-sm font-semibold text-ghana-red hover:underline"
                          >
                            Open editor <ChevronRight className="w-4 h-4" />
                          </Link>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="p-10 text-center">
                    <Sparkles className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="font-semibold text-gray-900 dark:text-white">No open drafts</p>
                    <p className="text-sm text-gray-500 mt-1">Start a new story to fill your workspace.</p>
                    <Link to="/admin/editor" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ghana-red hover:underline">
                      Write article <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </section>

              <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-5">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-5 h-5 text-green-600" /> Editorial checklist
                </h2>
                <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                  {[
                    'Verify names, dates and figures before submitting.',
                    'Write a clear headline and a useful standfirst.',
                    'Credit every source and link the original report.',
                    'Add local context for imported publisher briefs.',
                    'Check the image and caption before publishing.',
                  ].map(item => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-xs text-blue-800 dark:text-blue-200 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Writer submissions are reviewed by an admin before they go live.</span>
                </div>
              </section>
            </div>

            <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-ghana-red" /> Recent activity
                </h2>
                <button type="button" onClick={() => goToArticles()} className="text-sm font-semibold text-ghana-red hover:underline">
                  All articles
                </button>
              </div>
              {recentArticles.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {recentArticles.map(article => (
                    <div key={article.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{article.title}</h3>
                        <p className="text-xs text-gray-400 mt-1">
                          {article.category} · {formatArticleDate(article.publishedAt)} · {(article.views || 0).toLocaleString()} views
                        </p>
                      </div>
                      <StatusBadge status={article.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center text-sm text-gray-500">No activity yet.</div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'articles' && (
          <section>
            <div className="bg-white dark:bg-gray-900 p-4 rounded-t-xl border border-gray-200 dark:border-gray-800 border-b-0 flex flex-col xl:flex-row gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search your stories…"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-red text-sm"
                />
              </div>
              <select
                aria-label="Filter by status"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value as 'all' | ArticleStatus)}
                className="w-full xl:w-44 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-ghana-red"
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="pending">In review</option>
                <option value="draft">Draft</option>
                <option value="rejected">Needs revision</option>
              </select>
              <select
                aria-label="Filter by category"
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="w-full xl:w-44 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-ghana-red"
              >
                <option value="All">All categories</option>
                {Object.values(Category).map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <select
                aria-label="Sort articles"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortKey)}
                className="w-full xl:w-40 px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-ghana-red"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="views">Most viewed</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>

            <div className="bg-white dark:bg-gray-900 border-x border-t border-gray-200 dark:border-gray-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" /> Showing {visibleArticles.length} of {myArticles.length} articles
              </span>
              {hasFilters && (
                <button type="button" onClick={clearFilters} className="font-semibold text-ghana-red hover:underline">
                  Clear filters
                </button>
              )}
            </div>

            {selectedCount > 0 && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-x border-t border-yellow-200 dark:border-yellow-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-yellow-900 dark:text-yellow-200">
                  {selectedCount} draft{selectedCount === 1 ? '' : 's'} selected
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleBulkSubmit}
                    className="inline-flex items-center gap-1.5 bg-ghana-black text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-gray-800"
                  >
                    <Send className="w-4 h-4" /> Submit selected for review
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

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-b-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs uppercase tracking-wider">
                      <th className="w-10 px-4 py-4">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all drafts"
                          disabled={selectableArticles.length === 0}
                          className="w-4 h-4 accent-ghana-red"
                        />
                      </th>
                      <th className="px-6 py-4 font-semibold">Story</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Views</th>
                      <th className="px-6 py-4 font-semibold">Updated</th>
                      <th className="px-6 py-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {visibleArticles.length > 0 ? (
                      visibleArticles.map(article => {
                        const selectable = article.status === 'draft' || article.status === 'rejected';
                        return (
                          <tr key={article.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            <td className="px-4 py-4">
                              <input
                                type="checkbox"
                                checked={selectedIds.has(article.id)}
                                onChange={() => toggleSelect(article.id)}
                                aria-label={`Select ${article.title}`}
                                disabled={!selectable}
                                className="w-4 h-4 accent-ghana-red"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-800 flex-shrink-0 overflow-hidden">
                                  <ArticleImage article={article} alt="" className="h-full w-full object-cover" />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1 max-w-xs">{article.title}</h3>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                    {article.trending && (
                                      <span className="text-[10px] bg-ghana-yellow px-1.5 py-0.5 rounded font-bold text-black">TRENDING</span>
                                    )}
                                    {article.sourceName && (
                                      <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold">
                                        Via {article.sourceName}
                                      </span>
                                    )}
                                    {article.sourceUrl && (
                                      <a
                                        href={article.sourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-0.5 text-[10px] text-blue-600 dark:text-blue-400 hover:underline"
                                      >
                                        Original <Eye className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4"><StatusBadge status={article.status} /></td>
                            <td className="px-6 py-4">
                              <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                                {article.category}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{(article.views || 0).toLocaleString()}</td>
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
                                <Link
                                  to={`/admin/editor/${article.id}`}
                                  className="p-2 text-gray-400 hover:text-green-500 transition-colors rounded"
                                  title="Edit article"
                                  aria-label={`Edit ${article.title}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Link>
                                {selectable && (
                                  <button
                                    type="button"
                                    onClick={() => handleSubmitForReview(article)}
                                    className="p-2 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded"
                                    title="Submit for review"
                                    aria-label={`Submit ${article.title} for review`}
                                  >
                                    <Send className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDelete(article.id)}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors rounded"
                                  title="Delete article"
                                  aria-label={`Delete ${article.title}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-14 text-center text-gray-500 dark:text-gray-400">
                          <BookOpen className="w-8 h-8 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                          <p className="font-semibold">No articles found</p>
                          <p className="text-sm mt-1">Try another filter or start a new story.</p>
                          {hasFilters && (
                            <button type="button" onClick={clearFilters} className="mt-4 text-sm font-semibold text-ghana-red hover:underline">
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

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-5">
              <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-1">
                <TrendingUp className="w-5 h-5 text-ghana-red" /> Top performing stories
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">Ranked by reader views in this browser.</p>
              {myArticles.filter(a => (a.views || 0) > 0).length > 0 ? (
                <div className="space-y-4">
                  {[...myArticles]
                    .sort((a, b) => (b.views || 0) - (a.views || 0))
                    .slice(0, 6)
                    .map((article, index) => (
                      <div key={article.id}>
                        <div className="flex items-center justify-between gap-3 text-sm mb-1.5">
                          <span className="font-medium text-gray-800 dark:text-gray-200 truncate">
                            <span className="text-gray-400 mr-2">{index + 1}.</span>{article.title}
                          </span>
                          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">
                            {(article.views || 0).toLocaleString()} views
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-ghana-red"
                            style={{ width: `${Math.max(4, ((article.views || 0) / maxViews) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="p-10 text-center text-sm text-gray-500">
                  Publish a story to start collecting views.
                </div>
              )}
            </section>

            <div className="grid md:grid-cols-2 gap-6">
              <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-5">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4">By category</h2>
                {categoryStats.length > 0 ? (
                  <div className="space-y-3">
                    {categoryStats.map(([category, stats]) => (
                      <div key={category} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-gray-700 dark:text-gray-300">{category}</span>
                        <span className="text-xs text-gray-500">
                          {stats.count} article{stats.count === 1 ? '' : 's'} · {stats.views.toLocaleString()} views
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No category data yet.</p>
                )}
              </section>
              <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-5">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4">Workspace summary</h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500 dark:text-gray-400">Average views</dt>
                    <dd className="font-semibold text-gray-900 dark:text-white">
                      {myArticles.length ? Math.round(totalViews / myArticles.length).toLocaleString() : '0'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500 dark:text-gray-400">Published share</dt>
                    <dd className="font-semibold text-gray-900 dark:text-white">
                      {myArticles.length ? Math.round((counts.published / myArticles.length) * 100) : 0}%
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500 dark:text-gray-400">Submitted for review</dt>
                    <dd className="font-semibold text-gray-900 dark:text-white">{counts.pending}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500 dark:text-gray-400">Needs revision</dt>
                    <dd className="font-semibold text-gray-900 dark:text-white">{counts.rejected}</dd>
                  </div>
                </dl>
                <div className="mt-5 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-xs text-purple-800 dark:text-purple-200 flex items-start gap-2">
                  <ArrowUpDown className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Views are local demo counters and reset with browser data.</span>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WriterDashboard;
