import React, { lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import BreakingNews from './components/BreakingNews';
import { AuthProvider } from './context/AuthContext';
import { ArticleProvider } from './context/ArticleContext';
import { PersonalizationProvider } from './context/PersonalizationContext';
import { ApplicationProvider } from './context/ApplicationContext';
import { ForumProvider } from './context/ForumContext';
import { BookmarkProvider } from './context/BookmarkContext';
import { SearchProvider } from './context/SearchContext';
import { LiveNewsProvider } from './context/LiveNewsContext';
import { IPTVProvider } from './context/IPTVContext';
import { StationsProvider } from './context/StationsContext';
import { PublisherGrowthProvider } from './services/publisherGrowth';

import { route } from './utils/routeWrapper';

// Route-level code splitting keeps the initial bundle small.
const AuthorPage = route(lazy(() => import('./pages/AuthorPage')));
const NewsletterPage = route(lazy(() => import('./pages/NewsletterPage')));
const Home = route(lazy(() => import('./pages/Home')));
const SearchResults = route(lazy(() => import('./pages/SearchResults')));
const ArticleDetail = route(lazy(() => import('./pages/ArticleDetail')));
const Community = route(lazy(() => import('./pages/Community')));
const Roadmap = route(lazy(() => import('./pages/Roadmap')));
const SignIn = route(lazy(() => import('./pages/SignIn')));
const SignUp = route(lazy(() => import('./pages/SignUp')));
const Profile = route(lazy(() => import('./pages/Profile')));
const SubmitStory = route(lazy(() => import('./pages/SubmitStory')));
const AdminDashboard = route(lazy(() => import('./pages/AdminDashboard')));
const WriterDashboard = route(lazy(() => import('./pages/WriterDashboard')));
const ArticleEditor = route(lazy(() => import('./pages/ArticleEditor')));
const LiveMedia = route(lazy(() => import('./pages/LiveMedia')));
const LiveNewsPage = route(lazy(() => import('./pages/LiveNewsPage')));
const SportsPage = route(lazy(() => import('./pages/SportsPage')));
const WriterApplication = route(lazy(() => import('./pages/WriterApplication')));
const TopicDetail = route(lazy(() => import('./pages/TopicDetail')));
const NewTopic = route(lazy(() => import('./pages/NewTopic')));
const Bookmarks = route(lazy(() => import('./pages/Bookmarks')));
const InfoPage = route(lazy(() => import('./pages/InfoPage')));
const ContactPage = route(lazy(() => import('./pages/ContactPage')));

const Layout = () => {
  const focusMain = () => {
    const main = document.getElementById('main-content');
    if (main) {
      main.focus();
      main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 transition-colors">
      <button
        type="button"
        onClick={focusMain}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-ghana-red focus:px-4 focus:py-2 focus:text-white focus:font-semibold"
      >
        Skip to main content
      </button>
      <BreakingNews />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-grow outline-none">
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="min-h-[40vh] flex items-center justify-center text-gray-500 dark:text-gray-400"
            >
              Loading…
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ArticleProvider>
        <PersonalizationProvider>
          <ApplicationProvider>
            <PublisherGrowthProvider>
              <ForumProvider>
              <BookmarkProvider>
                <SearchProvider>
                  <LiveNewsProvider>
                    <IPTVProvider>
                      <StationsProvider>
                        <Router>
                          <Routes>
                            <Route path="/" element={<Layout />}>
                              <Route index element={<Home />} />
                              <Route path="search" element={<SearchResults />} />
                              <Route path="article/:id" element={<ArticleDetail />} />
                              <Route path="category/:category" element={<Home />} />
                              <Route path="community" element={<Community />} />
                              <Route path="community/new" element={<NewTopic />} />
                              <Route path="community/topic/:id" element={<TopicDetail />} />
                              <Route path="roadmap" element={<Roadmap />} />
                              <Route path="about" element={<InfoPage variant="about" />} />
                              <Route path="privacy" element={<InfoPage variant="privacy" />} />
                              <Route path="terms" element={<InfoPage variant="terms" />} />
                              <Route path="sources" element={<InfoPage variant="sources" />} />
                              <Route path="editorial" element={<InfoPage variant="editorial" />} />
                              <Route path="contact" element={<ContactPage />} />
                              <Route path="live" element={<LiveMedia />} />
                              <Route path="live-news" element={<LiveNewsPage />} />
                              <Route path="sports" element={<SportsPage />} />
                              <Route path="signin" element={<SignIn />} />
                              <Route path="signup" element={<SignUp />} />
                              <Route path="profile" element={<Profile />} />
                              <Route path="bookmarks" element={<Bookmarks />} />
                              <Route path="submit-story" element={<SubmitStory />} />
                              <Route path="apply-writer" element={<WriterApplication />} />
                              <Route path="author/:authorId" element={<AuthorPage />} />
                              <Route path="newsletter" element={<NewsletterPage />} />
                              <Route path="admin" element={<AdminDashboard />} />
                              <Route path="writer" element={<WriterDashboard />} />
                              <Route path="admin/editor" element={<ArticleEditor />} />
                              <Route path="admin/editor/:id" element={<ArticleEditor />} />
                              <Route path="*" element={<Navigate to="/" replace />} />
                            </Route>
                          </Routes>
                        </Router>
                      </StationsProvider>
                    </IPTVProvider>
                  </LiveNewsProvider>
                </SearchProvider>
              </BookmarkProvider>
            </ForumProvider>
            </PublisherGrowthProvider>
          </ApplicationProvider>
        </PersonalizationProvider>
      </ArticleProvider>
    </AuthProvider>
  );
};

export default App;
