import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { useApplications } from '../context/ApplicationContext';
import { Navigate, Link } from 'react-router-dom';
import NewsCard from '../components/NewsCard';
import { User, Mail, MessageSquare, PenTool, FileText, LayoutDashboard, CheckCircle2, Clock, XCircle, File, UserPlus } from 'lucide-react';
import { getCommentedArticleIds } from '../utils/commentStore';
import { Badge, getUserBadges } from '../utils/badges';
import { formatArticleDate } from '../utils/dates';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { articles } = useArticles();
  const { getUserApplication } = useApplications();
  const { readingHistory, favoriteCategories, toggleFavoriteCategory, clearReadingHistory } = usePersonalization();

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const myArticles = articles.filter(a => a.authorId === user.id);
  const commentedArticleIds = getCommentedArticleIds(user.id);
  const commentedArticles = articles.filter(article => commentedArticleIds.includes(article.id)).slice(0, 3);
  const isStaff = user.role === 'admin' || user.role === 'writer';
  const dashboardPath = user.role === 'writer' ? '/writer' : '/admin';
  const writerApplication = getUserApplication(user.id);
  const userBadges = getUserBadges(user.id, user.role, myArticles.length, commentedArticles.length);

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'published': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <File className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'published': return <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Published</span>;
      case 'pending': return <span className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Pending Review</span>;
      case 'rejected': return <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Rejected</span>;
      default: return <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Draft</span>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">My Profile</h1>
        
        {/* User Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-12 flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <User className="w-64 h-64" />
            </div>
            
            <div className="w-24 h-24 bg-ghana-yellow rounded-full flex items-center justify-center text-4xl font-bold text-ghana-black shadow-inner shrink-0 relative z-10">
                {user.name.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1 text-center md:text-left relative z-10">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
                    {user.role === 'admin' && (
                        <span className="bg-ghana-red text-white text-xs font-bold px-2 py-0.5 rounded">ADMIN</span>
                    )}
                    {user.role === 'writer' && (
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded">WRITER</span>
                    )}
                </div>

                {userBadges.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                        {userBadges.map(badge => (
                            <Badge key={badge} type={badge} />
                        ))}
                    </div>
                )}
                
                <div className="flex items-center justify-center md:justify-start gap-2 text-gray-600 dark:text-gray-400 mb-4">
                    <Mail className="w-4 h-4" />
                    <span>{user.email}</span>
                </div>
                
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                        <User className="w-4 h-4" /> Member
                    </div>
                    {isStaff ? (
                         <Link to={dashboardPath} className="inline-flex items-center gap-2 px-4 py-2 bg-ghana-black text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors">
                            <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </Link>
                    ) : (
                        <Link to="/submit-story" className="inline-flex items-center gap-2 px-4 py-2 bg-ghana-black text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors">
                            <PenTool className="w-4 h-4" /> Write a Story
                        </Link>
                    )}
                </div>
</div>
         </div>

         {!isStaff && (
           <div className="mb-8">
             {writerApplication ? (
               <div className={`p-6 rounded-xl border ${
                 writerApplication.status === 'pending' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' :
                 writerApplication.status === 'approved' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
                 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
               }`}>
                 <div className="flex items-start gap-4">
                   {writerApplication.status === 'pending' && <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />}
                   {writerApplication.status === 'approved' && <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />}
                   {writerApplication.status === 'rejected' && <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />}
                   <div>
                     <h3 className={`font-bold ${
                       writerApplication.status === 'pending' ? 'text-yellow-800 dark:text-yellow-200' :
                       writerApplication.status === 'approved' ? 'text-green-800 dark:text-green-200' :
                       'text-red-800 dark:text-red-200'
                     }`}>
                       {writerApplication.status === 'pending' && 'Writer Application Under Review'}
                       {writerApplication.status === 'approved' && 'Writer Application Approved!'}
                       {writerApplication.status === 'rejected' && 'Writer Application Update'}
                     </h3>
                     <p className={`text-sm mt-1 ${
                       writerApplication.status === 'pending' ? 'text-yellow-700 dark:text-yellow-300' :
                       writerApplication.status === 'approved' ? 'text-green-700 dark:text-green-300' :
                       'text-red-700 dark:text-red-300'
                     }`}>
                       {writerApplication.status === 'pending' && "Our team is reviewing your application. You'll be notified once a decision is made."}
                       {writerApplication.status === 'approved' && 'Congratulations! You now have writer access. Visit your dashboard to start writing.'}
                       {writerApplication.status === 'rejected' && (writerApplication.reviewNotes || 'Thank you for your interest. Unfortunately, we cannot proceed at this time.')}
                     </p>
                     <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Submitted on {writerApplication.submittedAt}</p>
                   </div>
                 </div>
               </div>
             ) : (
               <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                 <div className="flex items-center justify-between flex-wrap gap-4">
                   <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center">
                       <UserPlus className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                     </div>
                     <div>
                       <h3 className="font-bold text-gray-900 dark:text-white">Become a LUTTERME Writer</h3>
                       <p className="text-sm text-gray-600 dark:text-gray-400">Share your voice with our community. Apply to join our writing team.</p>
                     </div>
                   </div>
                   <Link 
                     to="/apply-writer" 
                     className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors text-sm whitespace-nowrap"
                   >
                     Apply Now
                   </Link>
                 </div>
               </div>
             )}
           </div>
         )}

         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Submitted Stories Section */}
            <div>
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                    <FileText className="w-5 h-5 text-ghana-green" />
                    My Stories
                </h3>
                <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800 h-full">
                    {myArticles.length > 0 ? (
                        <div className="flex flex-col space-y-4">
                            {myArticles.map(article => (
                                <div key={article.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 pb-4 last:pb-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-xs text-ghana-red font-bold uppercase">{article.category}</span>
                                        <div className="flex items-center gap-1.5">
                                            {getStatusIcon(article.status)}
                                            {getStatusLabel(article.status)}
                                        </div>
                                    </div>
                                    <Link to={article.status === 'published' ? `/article/${article.id}` : '#'} className={`font-medium text-gray-900 dark:text-white text-sm line-clamp-2 ${article.status === 'published' ? 'hover:text-blue-600 dark:hover:text-blue-400' : 'cursor-default'}`}>
                                        {article.title}
                                    </Link>
                                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                                        <Clock className="w-3 h-3" /> Submitted {formatArticleDate(article.publishedAt)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 flex flex-col items-center">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
                                <PenTool className="w-6 h-6 text-gray-400" />
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">You haven't submitted any stories yet.</p>
                            {!isStaff && (
                                <Link to="/submit-story" className="text-sm font-bold text-ghana-red hover:underline">
                                    Become a Citizen Reporter
                                </Link>
                            )}
                            {isStaff && (
                                <Link to="/admin/editor" className="text-sm font-bold text-ghana-red hover:underline">
                                    Write your first article
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Comment Activity Section */}
            <div>
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                    <MessageSquare className="w-5 h-5 text-ghana-red" />
                    Comment History
                </h3>
                
                <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border border-gray-100 dark:border-gray-800 h-full">
                    {commentedArticles.length > 0 ? (
                        <div className="flex flex-col space-y-4">
                            {commentedArticles.map(article => (
                                <div key={article.id} className="border-b border-gray-50 dark:border-gray-800 last:border-0 pb-4 last:pb-0">
                                    <span className="text-xs text-ghana-red font-bold uppercase mb-1 block">{article.category}</span>
                                    <Link to={`/article/${article.id}`} className="font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-sm line-clamp-2">
                                        {article.title}
                                    </Link>
                                    <p className="text-xs text-gray-400 mt-1">Commented recently</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500 dark:text-gray-400">You haven't commented on any articles yet.</p>
                            <Link to="/" className="text-ghana-red font-medium hover:underline mt-2 inline-block">Start reading</Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;