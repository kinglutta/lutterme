import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { MOCK_COMMENTS } from '../constants';
import Sidebar from '../components/Sidebar';
import NewsCard from '../components/NewsCard';
import BookmarkButton from '../components/BookmarkButton';
import ArticleImage from '../components/ArticleImage';
import RichContent from '../components/RichContent';
import SourceLink from '../components/SourceLink';
import { generateArticleSummary } from '../services/geminiService';
import { Clock, User, Share2, MessageCircle, Sparkles, Facebook, Twitter, ThumbsUp, Send, Volume2, StopCircle, Lock, AlertTriangle, MapPin, ExternalLink, Copy, Check, Minus, Plus } from 'lucide-react';
import { Article, Comment } from '../types';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { useLiveNews } from '../context/LiveNewsContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { getArticleComments, saveArticleComments, submitArticleComment } from '../utils/commentStore';
import { makeId } from '../utils/storage';
import { formatArticleDate } from '../utils/dates';
import { SEOHead, articleJsonLd, breadcrumbJsonLd, DEFAULT_IMAGE } from '../services/seo';

const readTime = (content: string): string => {
  const words = content.trim().split(/\s+/).length;
  return `${Math.ceil(words / 220)} min read`;
};

const ArticleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { getArticle, addArticle } = useArticles();
  const { liveArticles } = useLiveNews();
  const { user } = useAuth();
  const { recordArticleView, getRecommendedArticles } = usePersonalization();

  // Live/ticker stories may arrive through router state, or be found directly
  // in the live feed, so every internal link opens a real in-app article.
  const routedArticle = (location.state as { article?: Article } | null)?.article;
  const liveArticle = liveArticles.find(item => item.id === id);
  const article = getArticle(id || '') || routedArticle || liveArticle;

  const [summary, setSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [copied, setCopied] = useState(false);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  // Comment State
  const [comments, setComments] = useState<Comment[]>(() =>
    getArticleComments(id || '', MOCK_COMMENTS)
  );
  const [newCommentText, setNewCommentText] = useState('');

  const recommendedArticles = article ? getRecommendedArticles(article, 3) : [];

  // Make a routed live brief part of the local library so bookmarking,
  // comments and related stories work exactly like any other article.
  useEffect(() => {
    const sourceArticle = routedArticle || liveArticle;
    if (sourceArticle && !getArticle(sourceArticle.id)) {
      addArticle(sourceArticle);
    }
  }, [routedArticle, liveArticle, addArticle, getArticle]);

  const articleId = article?.id;
  useEffect(() => {
    if (articleId) recordArticleView(articleId);
  }, [articleId, recordArticleView]);

  // Scroll Progress Listener
  useEffect(() => {
    const handleScroll = () => {
        const totalScroll = document.documentElement.scrollTop;
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scroll = `${totalScroll / windowHeight}`;
        setScrollProgress(Number(scroll));
    }
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Audio Cleanup
  useEffect(() => {
    return () => {
        window.speechSynthesis.cancel();
    }
  }, []);
  
  // Reset article-specific state when the article changes
  useEffect(() => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSummary(null);
      setComments(getArticleComments(id || '', MOCK_COMMENTS));
  }, [id]);

  if (!article) {
      return <div className="p-12 text-center">Article not found</div>;
  }

  // Legacy imported stories stored plain text with attribution baked in.
  // Keep the prose clean now that attribution has its own credit panel.
  const plainBody = article.sourceName
    ? article.content
        .replace(/^Publisher syndication from[^\n]*\n+/, '')
        .replace(/\n*Read the original report:\s*\S+\s*$/, '')
        .trim()
    : article.content;

  // Permission check for non-published articles
  const canView = article.status === 'published' || (user && (user.role === 'admin' || user.role === 'writer'));

  if (!canView) {
      return (
        <div className="p-12 text-center flex flex-col items-center">
             <Lock className="w-12 h-12 text-gray-300 mb-4" />
             <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">This article is not available.</h2>
             <p className="text-gray-500">It may be under review or has been removed.</p>
             <Link to="/" className="mt-4 text-ghana-red font-semibold hover:underline">Return Home</Link>
        </div>
      );
  }

  const toggleSpeech = () => {
      if (isSpeaking) {
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
      } else {
          const utterance = new SpeechSynthesisUtterance(`${article.title}. ${article.content}`);
          utterance.onend = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
          setIsSpeaking(true);
      }
  };

  const handleGenerateSummary = async () => {
    setLoadingSummary(true);
    const result = await generateArticleSummary(article.content);
    setSummary(result);
    setLoadingSummary(false);
  };

  const shareUrl = window.location.href;
  const shareText = encodeURIComponent(article.title);

  const handleShare = async (platform: 'facebook' | 'twitter' | 'whatsapp') => {
    const message = `${decodeURIComponent(shareText)}\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(message);
      setCopiedPlatform(platform);
      window.setTimeout(() => setCopiedPlatform(null), 1800);
    } catch {
      window.prompt('Copy this share text:', message);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be unavailable in restricted contexts; the share buttons
      // below still give readers a way to pass the in-app link along.
    }
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !user) return;

    const newComment: Comment = {
      id: makeId('c'),
      userId: user.id,
      user: user.name,
      text: newCommentText.trim(),
      timestamp: 'Just now',
      likes: 0
    };

    setComments(prev => {
      const next = [newComment, ...prev];
      saveArticleComments(article.id, next);
      return next;
    });
    setNewCommentText('');
    // Phase 9 backend delivery: mirror new reader comments to the backend when
    // a backend base URL is configured; local persistence is unchanged.
    void submitArticleComment(article.id, newComment);
  };

  const handleLikeComment = (commentId: string) => {
    setComments(prev => {
      const next = prev.map(comment =>
        comment.id === commentId ? { ...comment, likes: comment.likes + 1 } : comment
      );
      saveArticleComments(article.id, next);
      return next;
    });
  };

  const articleMeta = {
    title: article.title,
    description: article.excerpt,
    path: `/article/${article.id}`,
    image: article.imageUrl || DEFAULT_IMAGE,
    type: 'article' as const,
    publishedAt: article.publishedAt,
    author: article.author,
    section: article.category,
    article: {
      sourceName: article.sourceName,
      sourceUrl: article.sourceUrl,
    },
  };

  return (
    <>
      <SEOHead
        {...articleMeta}
        jsonLd={[
          articleJsonLd(article),
          breadcrumbJsonLd([
            { name: 'Home', url: '/' },
            { name: article.category, url: `/category/${String(article.category).toLowerCase()}` },
            { name: article.title, url: `/article/${article.id}` },
          ]),
        ]}
      />
      <div className="relative">
      {/* Reading Progress Bar */}
      <div className="fixed top-16 left-0 w-full h-1 bg-transparent z-40">
        <div className="h-full bg-ghana-red transition-all duration-300 ease-out" style={{ width: `${scrollProgress * 100}%` }}></div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {article.status !== 'published' && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 mb-8 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                    <p className="text-sm font-bold text-yellow-800 dark:text-yellow-200">
                        {article.status === 'pending' ? 'Pending Review' : 'Draft Mode'}
                    </p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-300">
                        This article is visible to you because you are a staff member. It is not yet public.
                    </p>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white dark:bg-gray-900 p-0 lg:p-6 rounded-lg transition-colors">
            <div className="mb-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                  <Link to={`/category/${article.category.toLowerCase()}`} className={`text-sm font-bold uppercase mb-2 inline-block px-2 py-0.5 rounded-lg ${article.category === 'News' ? 'bg-red-50 text-ghana-red dark:bg-red-900/20 dark:text-red-400' : article.category === 'Sports' ? 'bg-green-50 text-ghana-green dark:bg-green-900/20 dark:text-green-400' : article.category === 'Business' ? 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' : article.category === 'Technology' ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' : article.category === 'Entertainment' ? 'bg-pink-50 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400' : 'bg-teal-50 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400'}`}>
                      {article.category}
                  </Link>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300" aria-label="Text size controls">
                      <button
                        type="button"
                        onClick={() => setFontScale(scale => Math.max(0.9, Number((scale - 0.1).toFixed(2))))}
                        className="p-1.5 rounded-l-full hover:bg-white dark:hover:bg-gray-700 transition-colors"
                        aria-label="Decrease text size"
                        title="Smaller text"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-1 text-xs font-bold tabular-nums">Aa</span>
                      <button
                        type="button"
                        onClick={() => setFontScale(scale => Math.min(1.4, Number((scale + 0.1).toFixed(2))))}
                        className="p-1.5 rounded-r-full hover:bg-white dark:hover:bg-gray-700 transition-colors"
                        aria-label="Increase text size"
                        title="Larger text"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button 
                      onClick={toggleSpeech}
                      className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full transition-colors"
                    >
                      {isSpeaking ? <StopCircle className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
                      {isSpeaking ? 'Stop Listening' : 'Listen'}
                    </button>
                  </div>
              </div>
               <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4 leading-tight">
                  {article.title}
               </h1>
               <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800 pb-6">
                  <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-500 dark:text-gray-300" />
                      </div>
                      <Link
                        to={`/author/${article.authorId || article.author.toLowerCase().replace(/\s+/g, '-')}`}
                        className="font-medium text-gray-900 dark:text-gray-200 hover:text-ghana-red transition-colors"
                      >
                        {article.author}
                      </Link>
                  </div>
                  <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {formatArticleDate(article.publishedAt)}
                  </div>
                  <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {readTime(article.content)}
                  </div>
                  {article.location && (
                      <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" /> {article.location}
                      </div>
                  )}
                  <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" /> {comments.length} Comments
                  </div>
               </div>
            </div>

            <div className="mb-8 overflow-hidden rounded-lg">
               <ArticleImage article={article} alt={article.title} className="max-h-[500px] w-full object-cover" />
               <p className="mt-2 text-xs italic text-gray-400 dark:text-gray-500">
                 {article.sourceName
                   ? `Publisher image via ${article.sourceName} when available; generated LUTTERME artwork otherwise.`
                   : 'Animated LUTTERME artwork or illustrative image.'}
               </p>
            </div>

            {/* AI Summary Section */}
            <div className="mb-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
               <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-blue-900 dark:text-blue-200 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-ghana-yellow fill-current" /> 
                      Smart Brief
                  </h3>
                  {!summary && !loadingSummary && (
                      <button 
                          onClick={handleGenerateSummary}
                          className="text-xs bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-700 px-3 py-1 rounded-full font-semibold hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors"
                      >
                          Generate AI Summary
                      </button>
                  )}
               </div>
               
               {loadingSummary && (
                   <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300 animate-pulse">
                       <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                       <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-75"></div>
                       <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                       Processing with Gemini...
                   </div>
               )}

               {summary && (
                   <div className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed animate-in fade-in">
                       {summary}
                   </div>
               )}
            </div>

            <div
               className="prose prose-lg dark:prose-invert max-w-none text-gray-800 dark:text-gray-300 mb-10"
               style={{ fontSize: `${fontScale}rem` }}
             >
               <p className="font-semibold text-xl mb-6 text-gray-600 dark:text-gray-200">{article.excerpt}</p>
               {article.bodyHtml ? (
                 <RichContent
                   html={article.bodyHtml}
                   category={article.category}
                   seed={article.id}
                 />
               ) : (
                 <div className="whitespace-pre-line">{plainBody}</div>
               )}
             </div>

             {article.sourceName && (
                <div className="mb-8 rounded-xl border-l-4 border-ghana-red bg-gray-50 p-4 dark:bg-gray-800/60">
                   <div className="flex items-start gap-3">
                      <ExternalLink className="w-4 h-4 text-ghana-red mt-0.5" />
                      <div>
                         <div className="mb-1 flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-ghana-red/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ghana-red">Publisher syndication</span>
                                <p className="text-sm font-bold text-gray-900 dark:text-white">Reported by {article.sourceName}</p>
                             </div>
                         <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            LUTTERME is crediting the original outlet; this is not LUTTERME original reporting. The full story is ready to read right here in the app.
                         </p>
                      </div>
                   </div>
                   {article.sourceUrl && (
                      <SourceLink
                         url={article.sourceUrl}
                         label="Copy original source"
                         className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gray-500 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-ghana-red dark:text-gray-400 dark:decoration-gray-600"
                      />
                   )}
                </div>
             )}

            <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-gray-100 dark:border-gray-800 mt-8 gap-4 mb-12">
               <div className="flex items-center gap-4">
                 <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                     <Share2 className="w-5 h-5" /> Keep this story on LUTTERME
                 </span>
               </div>
               <div className="flex flex-wrap gap-3 items-center">
                   <BookmarkButton articleId={article.id} />
                   <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-ghana-red text-white hover:bg-red-700 transition-colors text-sm font-semibold"
                   >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Link copied' : 'Copy in-app link'}
                   </button>
                   <button 
                      type="button"
                      onClick={() => handleShare('facebook')}
                      className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs font-medium"
                   >
                      {copiedPlatform === 'facebook' ? <Check className="w-3.5 h-3.5 text-ghana-green" /> : <Facebook className="w-3.5 h-3.5 fill-current" />}
                      {copiedPlatform === 'facebook' ? 'Copied for Facebook' : 'Copy for Facebook'}
                   </button>
                   <button 
                      type="button"
                      onClick={() => handleShare('twitter')}
                      className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs font-medium"
                   >
                      {copiedPlatform === 'twitter' ? <Check className="w-3.5 h-3.5 text-ghana-green" /> : <Twitter className="w-3.5 h-3.5 fill-current" />}
                      {copiedPlatform === 'twitter' ? 'Copied for X' : 'Copy for X'}
                   </button>
                   <button 
                      type="button"
                      onClick={() => handleShare('whatsapp')}
                      className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs font-medium"
                   >
                      {copiedPlatform === 'whatsapp' ? <Check className="w-3.5 h-3.5 text-ghana-green" /> : <MessageCircle className="w-3.5 h-3.5 fill-current" />}
                      {copiedPlatform === 'whatsapp' ? 'Copied for WhatsApp' : 'Copy for WhatsApp'}
                   </button>
               </div>
            </div>

            {/* Comments Section */}
            <div className="border-t border-gray-100 dark:border-gray-800 pt-8" id="comments">
               <h3 className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                  Comments <span className="text-gray-400 text-lg font-normal">({comments.length})</span>
               </h3>

               {user ? (
                 <>
                    {/* Comment Form */}
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-8">
                        <form onSubmit={handlePostComment}>
                            <textarea 
                                className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-ghana-yellow bg-white dark:bg-gray-900 dark:text-white min-h-[100px] text-sm"
                                placeholder={`Join the discussion as ${user.name}...`}
                                value={newCommentText}
                                onChange={(e) => setNewCommentText(e.target.value)}
                            ></textarea>
                            <div className="flex justify-between items-center mt-3">
                                <span className="text-xs text-gray-400">Please keep comments respectful.</span>
                                <button 
                                    type="submit" 
                                    disabled={!newCommentText.trim()}
                                    className="flex items-center gap-2 bg-ghana-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                                >
                                    <Send className="w-4 h-4" /> Post Comment
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Comments List */}
                    <div className="space-y-6">
                        {comments.map((comment) => (
                            <div key={comment.id} className="flex gap-4 animate-in fade-in slide-in-from-bottom-2">
                                <div className="flex-shrink-0">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold">
                                        {comment.user.charAt(0)}
                                    </div>
                                </div>
                                <div className="flex-grow">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100">{comment.user}</h4>
                                        <span className="text-xs text-gray-400">{comment.timestamp}</span>
                                    </div>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm mb-2 leading-relaxed">
                                        {comment.text}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs">
                                        <button 
                                            type="button"
                                            onClick={() => handleLikeComment(comment.id)}
                                            className="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-ghana-red transition-colors group"
                                            aria-label={`Like comment by ${comment.user}`}
                                        >
                                            <ThumbsUp className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" /> 
                                            <span>{comment.likes}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                 </>
               ) : (
                 <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-lg p-8 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 mb-4">
                        <Lock className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Members Only Content</h4>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                        Please sign in to read the conversation and share your thoughts with the community.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Link to="/signin" className="px-6 py-2 bg-ghana-black text-white rounded-full font-semibold hover:bg-gray-800 transition-colors">
                            Sign In
                        </Link>
                        <Link to="/signup" className="px-6 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-full font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            Create Account
                        </Link>
                    </div>
                 </div>
               )}
            </div>
            
            {/* Recommended Stories */}
            {recommendedArticles.length > 0 && (
                <div className="border-t border-gray-100 dark:border-gray-800 pt-8 mt-12">
                     <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Recommended for You</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {recommendedArticles.map(article => (
                            <NewsCard key={article.id} article={article} variant="standard" />
                        ))}
                     </div>
                </div>
            )}

          </div>
          
          <div className="lg:col-span-4">
              <Sidebar />
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default ArticleDetail;