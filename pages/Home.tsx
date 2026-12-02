import React, { useState, useEffect } from 'react';
import { useArticles } from '../context/ArticleContext';
import { usePersonalization } from '../context/PersonalizationContext';
import NewsCard from '../components/NewsCard';
import Sidebar from '../components/Sidebar';
import LiveNewsSection from '../components/LiveNewsSection';
import AutoWireStatus from '../components/AutoWireStatus';
import { Category } from '../types';
import { createAnimatedArtwork } from '../services/articleArtwork';
import { Play, TrendingUp, Eye, Clock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { SEOHead, defaultMeta, websiteJsonLd, breadcrumbJsonLd } from '../services/seo';

const categoryImage: Record<string, string> = {
  [Category.News]: `${import.meta.env.BASE_URL}assets/category-news.svg`,
  [Category.Sports]: `${import.meta.env.BASE_URL}assets/category-sports.svg`,
  [Category.Business]: `${import.meta.env.BASE_URL}assets/category-business.svg`,
  [Category.Tech]: `${import.meta.env.BASE_URL}assets/category-tech.svg`,
  [Category.Entertainment]: `${import.meta.env.BASE_URL}assets/category-entertainment.svg`,
  [Category.Lifestyle]: `${import.meta.env.BASE_URL}assets/category-lifestyle.svg`,
  [Category.World]: `${import.meta.env.BASE_URL}assets/category-world.svg`,
};

const Home: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const { publishedArticles } = useArticles();
  const { getForYouArticles } = usePersonalization();

  const categorySlug = category?.toLowerCase() === 'tech' ? 'technology' : category?.toLowerCase();
  const filteredArticles = category
    ? publishedArticles.filter(a => a.category.toLowerCase() === categorySlug)
    : publishedArticles;

  const displayArticles = filteredArticles.length > 0 ? filteredArticles : [];

  const forYouArticles = !category ? getForYouArticles(publishedArticles, 6) : [];

  const featured = displayArticles[0];
  const latestNews = displayArticles.filter(a => a.id !== featured?.id);

  const pageTitle = category
    ? `${category.charAt(0).toUpperCase() + category.slice(1)} News`
    : 'Latest Stories';

  // Animated stat counters
  const [stats, setStats] = useState({ articles: 0, views: 0, sources: 0 });
  useEffect(() => {
    const totalArticles = publishedArticles.length;
    const totalViews = publishedArticles.reduce((sum, a) => sum + (a.views || 0), 0);
    const totalSources = new Set(publishedArticles.map(a => a.sourceName).filter(Boolean)).size;
    let a = 0, v = 0, s = 0;
    const tA = setInterval(() => { a += Math.ceil(totalArticles / 40); if (a >= totalArticles) { a = totalArticles; clearInterval(tA); } setStats(prev => ({ ...prev, articles: a })); }, 16);
    const tV = setInterval(() => { v += Math.ceil(totalViews / 40); if (v >= totalViews) { v = totalViews; clearInterval(tV); } setStats(prev => ({ ...prev, views: v })); }, 16);
    const tS = setInterval(() => { s += 1; if (s >= totalSources) { s = totalSources; clearInterval(tS); } setStats(prev => ({ ...prev, sources: s })); }, 60);
    return () => { clearInterval(tA); clearInterval(tV); clearInterval(tS); };
  }, [publishedArticles]);

  const isCategoryPage = !!category;
  const categoryTitle = category ? `${category.charAt(0).toUpperCase()}${category.slice(1)} News` : 'LUTTERME — Ghana\'s Modern Pulse';
  const categoryDescription = category
    ? `Latest ${categorySlug} stories from Ghana and around the world, credited to original publishers.`
    : defaultMeta.description;

  return (
    <>
      <SEOHead
        title={isCategoryPage ? categoryTitle : defaultMeta.title}
        description={categoryDescription}
        path={isCategoryPage ? `/category/${categorySlug}` : '/'}
        image={defaultMeta.image}
        type="website"
        section={isCategoryPage ? categorySlug : undefined}
        jsonLd={[
          websiteJsonLd(),
          ...(isCategoryPage
            ? [
                breadcrumbJsonLd([
                  { name: 'Home', url: '/' },
                  { name: categorySlug ?? 'Category', url: `/category/${categorySlug}` },
                ]),
              ]
            : []),
        ]}
      />
      <div className="container mx-auto px-4 py-6">
      {/* Hero Section - full bleed banner */}
      {!category && featured && (
        <section className="mb-10 relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-xl group cursor-pointer" onClick={() => {}}>
          <div className="absolute inset-0 z-0">
            <img src={`${import.meta.env.BASE_URL}assets/hero-banner.svg`} alt="LUTTERME hero" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          </div>
          <div className="relative z-10 absolute bottom-0 left-0 p-8 md:p-12 w-full">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-ghana-red text-white rounded-full text-xs font-bold uppercase tracking-wider">Featured Story</span>
              <span className="text-xs font-medium text-ghana-yellow/90">· Breaking</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 drop-shadow-lg">{featured.title}</h1>
            <p className="text-lg md:text-xl text-gray-100 line-clamp-2 mb-6 drop-shadow">{featured.excerpt}</p>
            <div className="flex items-center gap-6 text-sm text-gray-300">
              <span className="flex items-center gap-1"><Eye className="w-3 h-3 fill-current" /> {featured.views.toLocaleString()} views</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3 fill-current" /> {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <span className="px-2 py-0.5 bg-white/10 backdrop-blur rounded text-ghana-yellow text-[10px] font-bold uppercase">{featured.category}</span>
            </div>
          </div>
          <Link to={`/article/${featured.id}`} className="absolute inset-0 z-20" aria-label="Read featured story" />
        </section>
      )}

      {!category && <AutoWireStatus />}

      {/* Live News Section - Only on Homepage */}
      {!category && <LiveNewsSection />}

      {!featured && !category && (
        <div className="text-center py-16 animate-fade-in">
          <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-400">No stories found in this section.</h2>
        </div>
      )}

      {/* Animated Stats Strip */}
      {!category && (
        <div className="mb-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[ { label: 'Stories', value: stats.articles, icon: <Play className="w-4 h-4" />, color: 'text-ghana-red' },
            { label: 'Total Views', value: stats.views.toLocaleString(), icon: <Eye className="w-4 h-4" />, color: 'text-ghana-yellow' },
            { label: 'Trending', value: publishedArticles.filter(a => a.trending).length, icon: <TrendingUp className="w-4 h-4" />, color: 'text-green-600' },
            { label: 'Sources', value: Math.max(stats.sources, 1), icon: <Clock className="w-4 h-4" />, color: 'text-blue-600' } ].map((stat, i) => (
            <div key={i} className="glass-strong rounded-xl p-5 animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-3xl font-black text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Column */}
        <div className="lg:col-span-8">
          {/* Latest News Grid */}
          {latestNews.length > 0 && (
            <div className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold border-l-4 border-ghana-red pl-3 text-gray-900 dark:text-white">{pageTitle}</h2>
                {!category && <Link to="/search?q=" className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">View All</Link>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestNews.slice(0, 6).map(article => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </div>
          )}

          {/* Personalized For You coverage - Only on Homepage */}
          {!category && forYouArticles.length > 0 && (
            <section className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold border-l-4 border-ghana-red pl-3 text-gray-900 dark:text-white">For You</h2>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Personalized coverage</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {forYouArticles.map(article => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </section>
          )}

          {/* Multimedia Strip - Only on Homepage */}
          {!category && (
            <div className="mb-10 rounded-2xl bg-ghana-black text-white p-6 md:p-8 relative overflow-hidden shadow-2xl border border-gray-800 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <div className="absolute top-0 right-0 w-72 h-72 bg-ghana-red opacity-10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
              <div className="relative z-10 flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Play className="w-6 h-6 fill-current" /> LUTTERME Multimedia
                </h2>
                <span className="text-xs font-bold bg-white/10 px-3 py-1 rounded-full border border-white/20">New Episodes</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[Category.News, Category.Sports, Category.Entertainment].map((item, i) => (
                  <Link key={item} to="/live" className="group relative aspect-video rounded-xl overflow-hidden cursor-pointer border border-gray-700 bg-gray-800">
                    <img src={categoryImage[item] || createAnimatedArtwork(item, `multimedia-${i}`)} alt={`${item} broadcast`} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 bg-white/25 backdrop-blur-md rounded-full flex items-center justify-center group-hover:bg-ghana-red group-hover:text-white transition-all border border-white/10">
                        <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 p-4 w-full bg-gradient-to-t from-black/90 to-transparent">
                      <span className="text-xs font-bold text-white line-clamp-1">Live radio and TV from LUTTERME</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Category Sections - Only on Homepage */}
          {!category && (
            <div className="space-y-10">
              {[Category.World, Category.Sports, Category.Entertainment].map((cat) => (
                <div key={cat} className="animate-fade-in" style={{ animationDelay: '300ms' }}>
                  <h2 className="text-xl font-bold border-b border-gray-200 dark:border-gray-800 pb-2 mb-6 flex justify-between items-center">
                    <span className={`${cat === Category.World ? 'text-blue-600 dark:text-blue-400' : cat === Category.Sports ? 'text-ghana-green dark:text-green-500' : 'text-purple-600 dark:text-purple-400'}`}>{cat}</span>
                    <Link to={`/category/${cat.toLowerCase()}`} className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white uppercase tracking-wider">
                      More {cat} &rarr;
                    </Link>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {publishedArticles.filter(a => a.category === cat).map(article => (
                      <NewsCard key={article.id} article={article} />
                    ))}
                    {publishedArticles.length < 5 && (
                      <div className="hidden md:block text-gray-400 text-sm">More stories coming soon…</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="lg:col-span-4">
          <Sidebar />
        </div>
      </div>
    </div>
    </>
  );
};

export default Home;
