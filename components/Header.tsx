import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Search, User as UserIcon, Sun, Moon, MapPin, LogOut, ChevronRight, PenTool, LayoutDashboard, Radio, UserPlus, Bookmark, Trophy } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Category, Article } from '../types';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { applyTheme, getStoredTheme } from '../utils/theme';
import ArticleImage from './ArticleImage';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Article[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isDark, setIsDark] = useState(() => getStoredTheme() === 'dark');
  const { user, logout } = useAuth();
  const { publishedArticles } = useArticles();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  // Live Search Logic using Context
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const results = publishedArticles.filter(article =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
      setShowResults(true);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [searchQuery, publishedArticles]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleTheme = () => setIsDark(current => !current);

  const runSearch = (query = searchQuery) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    setShowResults(false);
    setIsMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const handleResultClick = () => {
    setSearchQuery('');
    setShowResults(false);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isStaff = user && (user.role === 'admin' || user.role === 'writer');
  const dashboardPath = user?.role === 'writer' ? '/writer' : '/admin';

  // Marquee headline content (duplicated for seamless loop)
  const marqueeItems = publishedArticles.slice(0, 12);
  const marqueeText = marqueeItems.length
    ? marqueeItems
        .map(a => `${a.sourceName ? `${a.sourceName} · ` : ''}${a.title}`)
        .join('   •   ')
    : 'LUTTERME — Ghana\'s Modern Pulse — real-time news, sports, business, entertainment, live radio & TV';
  const marqueeFull = `${marqueeText}   •   ${marqueeText}`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 shadow-sm transition-colors duration-300">
      {/* Top Bar (Utility) */}
      <div className="bg-ghana-black text-white py-1 px-4 text-xs flex justify-between items-center hidden md:flex scan-line">
        <div className="flex items-center gap-4">
          <span>{new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <span className="flex items-center gap-1 text-ghana-yellow/90">
            <MapPin className="w-3 h-3" /> Accra, Ghana
          </span>
        </div>
        <div className="flex space-x-4">
          <Link to="/roadmap" className="hover:text-ghana-yellow transition-colors">Roadmap</Link>
          <a href="mailto:hello@lutterme.gh?subject=Advertising%20with%20LUTTERME" className="hover:text-ghana-yellow transition-colors">Advertise</a>
          <Link to="/roadmap" className="hover:text-ghana-yellow transition-colors">About Us</Link>
        </div>
      </div>

      {/* Live Breaking-Marquee Band */}
      <div className="bg-ghana-red text-white px-4 py-2 overflow-hidden relative scan-line">
        <div className="flex items-center gap-2 pl-4">
          <div className="w-2 h-2 bg-ghana-yellow rounded-full animate-pulse" />
          <span className="text-xs font-black uppercase tracking-wider">Live Wire</span>
        </div>
        <div className="flex items-center">
          <div className="flex whitespace-nowrap animate-marquee">
            <span className="text-sm font-semibold px-4">{marqueeFull}</span>
          </div>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-r from-transparent via-black/20 to-transparent dark:via-gray-950/80 pointer-events-none" />
      </div>

      <div className="container mx-auto px-4 h-16 flex items-center justify-between relative">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 bg-ghana-red rounded-sm relative flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-300">
            <div className="absolute w-full h-1/3 top-1/3 bg-ghana-yellow"></div>
            <div className="absolute w-full h-1/3 bottom-0 bg-ghana-green"></div>
            <div className="absolute z-10 text-black text-xl font-bold">★</div>
          </div>
          <span className="text-2xl font-black tracking-tighter text-ghana-black dark:text-white">
            LUTTER<span className="text-ghana-red">ME</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex space-x-6 font-semibold text-gray-700 dark:text-gray-300 items-center">
          <Link to="/" className="hover:text-ghana-red dark:hover:text-ghana-yellow transition-colors">Home</Link>
          {Object.values(Category).slice(0, 4).map((cat) => (
            <Link key={cat} to={`/category/${cat.toLowerCase()}`} className="hover:text-ghana-red dark:hover:text-ghana-yellow transition-colors">
              {cat}
            </Link>
          ))}
          <Link to="/community" className="hover:text-ghana-red dark:hover:text-ghana-yellow transition-colors">Community</Link>

          {/* Live Media Link */}
          <Link to="/live" className="flex items-center gap-1.5 px-3 py-1 bg-red-50 dark:bg-red-900/20 text-ghana-red rounded-full hover:bg-ghana-red hover:text-white transition-all text-xs font-bold uppercase">
            <Radio className="w-3 h-3" /> Live
          </Link>

          {/* Sports Link */}
          <Link to="/sports" className="flex items-center gap-1.5 px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full hover:bg-green-600 hover:text-white transition-all text-xs font-bold uppercase">
            <Trophy className="w-3 h-3" /> Sports
          </Link>
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors glass-strong"
            aria-label="Toggle Dark Mode"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Search Input Container */}
          <div className="relative" ref={searchRef}>
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="Search…"
                className="pl-9 pr-3 py-1.5 bg-white dark:bg-gray-800 dark:text-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-ghana-yellow w-32 focus:w-72 transition-all border border-gray-200 dark:border-gray-700"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { if (searchQuery.trim().length > 0) setShowResults(true); }}
              />
              <Search className="w-4 h-4 absolute left-3 top-2 text-gray-500 dark:text-gray-400" />
            </form>

            {/* Live Search Results Dropdown */}
            {showResults && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                {searchResults.length > 0 ? (
                  <div className="py-2">
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                      TOP RESULTS
                    </div>
                    {searchResults.slice(0, 5).map(result => (
                      <Link
                        key={result.id}
                        to={`/article/${result.id}`}
                        onClick={handleResultClick}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0"
                      >
                        <div className="w-10 h-10 rounded-lg bg-gray-200 flex-shrink-0 overflow-hidden">
                          <ArticleImage article={result} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{result.title}</h4>
                          <span className="text-xs text-ghana-red uppercase font-bold">{result.category}</span>
                        </div>
                      </Link>
                    ))}
                    {searchResults.length > 5 && (
                      <button
                        type="button"
                        onClick={() => runSearch()}
                        className="w-full text-center py-2 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 bg-gray-50 dark:bg-gray-800"
                      >
                        View all {searchResults.length} results
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
                    No stories found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-700 ml-2">
              {isStaff ? (
                <Link to={dashboardPath} className="text-gray-500 hover:text-ghana-red p-1" title="Staff Dashboard">
                  <LayoutDashboard className="w-5 h-5" />
                </Link>
              ) : (
                <Link to="/submit-story" className="text-gray-500 hover:text-ghana-red p-1" title="Submit Story">
                  <PenTool className="w-5 h-5" />
                </Link>
              )}
              <Link to="/profile" className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[110px] hover:text-ghana-red transition-colors" title="View Profile">
                {user.name}
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-500 hover:text-ghana-red"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <Link to="/signin" className="flex items-center gap-2 text-sm font-medium text-white bg-ghana-black dark:bg-gray-700 px-3 py-1.5 rounded hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors glass-strong">
              <UserIcon className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-600 dark:text-gray-400"
            aria-label="Toggle Dark Mode"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            className="text-gray-700 dark:text-gray-200"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shadow-xl absolute w-full left-0 animate-in slide-in-from-top-2 z-50 max-h-[90vh] overflow-y-auto glass-strong">
          <div className="flex flex-col p-4 space-y-4">
            <div className="relative w-full">
              <form onSubmit={handleSearchSubmit}>
                <input
                  type="text"
                  placeholder="Search news…"
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
              </form>
              {searchQuery.trim().length > 0 && (
                <div className="mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-inner border border-gray-100 dark:border-gray-700">
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                      {searchResults.slice(0, 3).map(result => (
                        <Link
                          key={result.id}
                          to={`/article/${result.id}`}
                          onClick={handleResultClick}
                          className="block px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{result.title}</h4>
                          <span className="text-xs text-ghana-red">{result.category}</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 text-sm text-gray-500 dark:text-gray-400 text-center">No results found.</div>
                  )}
                </div>
              )}
            </div>

            <Link to="/" className="text-lg font-medium text-gray-800 dark:text-gray-200 border-b border-gray-100 dark:border-gray-800 pb-2 flex justify-between items-center" onClick={() => setIsMenuOpen(false)}>
              Home <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>
            {Object.values(Category).map((cat) => (
              <Link
                key={cat}
                to={`/category/${cat.toLowerCase()}`}
                className="text-lg font-medium text-gray-600 dark:text-gray-400 pb-2 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center"
                onClick={() => setIsMenuOpen(false)}
              >
                {cat} <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            ))}
            <Link to="/live" className="text-lg font-medium text-ghana-red pb-2 border-b border-gray-50 dark:border-gray-800 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
              <Radio className="w-5 h-5" /> Live Radio & TV
            </Link>
            <Link to="/sports" className="text-lg font-medium text-green-700 dark:text-green-400 pb-2 border-b border-gray-50 dark:border-gray-800 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
              <Trophy className="w-5 h-5" /> Sports
            </Link>
            <Link to="/community" className="text-lg font-medium text-ghana-green pb-2" onClick={() => setIsMenuOpen(false)}>Community Forums</Link>
            {user ? (
              <>
                {isStaff ? (
                  <Link to={dashboardPath} className="text-lg font-medium text-ghana-black dark:text-gray-300 pb-2 border-t border-gray-100 dark:border-gray-800 pt-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                    <LayoutDashboard className="w-5 h-5" /> Staff Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/submit-story" className="text-lg font-medium text-ghana-black dark:text-gray-300 pb-2 border-t border-gray-100 dark:border-gray-800 pt-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                      <PenTool className="w-5 h-5" /> Submit Story
                    </Link>
                    <Link to="/apply-writer" className="text-lg font-medium text-purple-600 dark:text-purple-400 pb-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                      <UserPlus className="w-5 h-5" /> Apply as Writer
                    </Link>
                  </>
                )}
                <Link to="/profile" className="text-lg font-medium text-gray-700 dark:text-gray-300 pb-2 border-t border-gray-100 dark:border-gray-800 pt-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                  <UserIcon className="w-5 h-5" /> My Profile
                </Link>
                <Link to="/bookmarks" className="text-lg font-medium text-gray-700 dark:text-gray-300 pb-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                  <Bookmark className="w-5 h-5" /> Saved Articles
                </Link>
                <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="text-left text-lg font-medium text-ghana-red pb-2 border-t border-gray-100 dark:border-gray-800 pt-2 flex items-center gap-2">
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              </>
            ) : (
              <Link to="/signin" className="text-lg font-medium text-blue-600 pb-2 border-t border-gray-100 dark:border-gray-800 pt-2 flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                <UserIcon className="w-5 h-5" /> Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
