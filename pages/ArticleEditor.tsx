import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { Article, Category, ArticleStatus } from '../types';
import { Save, ArrowLeft, Upload, Image as ImageIcon, Loader2, Send } from 'lucide-react';
import SourceLink from '../components/SourceLink';
import { makeId } from '../utils/storage';
import { createAnimatedArtwork } from '../services/articleArtwork';

const ArticleEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { articles, addArticle, updateArticle, getArticle } = useArticles();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const isEditMode = !!id;
  const workspacePath = user?.role === 'admin' ? '/admin' : '/writer';

  const [formData, setFormData] = useState<Partial<Article>>({
    title: '',
    category: Category.News,
    content: '',
    excerpt: '',
    author: user?.name || '',
    authorId: user?.id || '',
    imageUrl: '',
    trending: false,
    status: 'draft'
  });

  useEffect(() => {
    if (isEditMode && id) {
      const existingArticle = getArticle(id);
      if (existingArticle) {
        // Permission check: Admin or Author
        if (user && (user.role === 'admin' || user.id === existingArticle.authorId)) {
            setFormData(existingArticle);
        } else {
            navigate(workspacePath);
        }
      } else {
        navigate(workspacePath);
      }
    } else if (user) {
        setFormData(prev => ({...prev, author: user.name, authorId: user.id}));
    }
  }, [id, isEditMode, getArticle, navigate, user]);

  if (!user || (user.role !== 'admin' && user.role !== 'writer')) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  // Mock upload functionality for image
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    // Simulate getting a file and creating a URL
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFormData({ ...formData, imageUrl: createAnimatedArtwork(formData.category || Category.News, formData.title || 'editor-story') });
    }
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setFormData({ ...formData, imageUrl: createAnimatedArtwork(formData.category || Category.News, formData.title || 'editor-story') });
      }
  };

  const handleSubmit = (e: React.FormEvent, targetStatus?: ArticleStatus) => {
    e.preventDefault();
    setIsLoading(true);

    const statusToSave = targetStatus || formData.status || 'draft';
    const shared = {
        title: formData.title?.trim() || 'Untitled story',
        excerpt: formData.excerpt?.trim() || formData.content?.substring(0, 150) || '',
        content: formData.content?.trim() || '',
        category: formData.category || Category.News,
        author: formData.author || user.name,
        authorId: formData.authorId || user.id,
        imageUrl: formData.imageUrl || createAnimatedArtwork(formData.category || Category.News, formData.title || 'editor-story'),
        trending: formData.trending || false,
        status: statusToSave,
        sourceUrl: formData.sourceUrl,
        sourceName: formData.sourceName,
        sourceIcon: formData.sourceIcon,
        videoUrl: formData.videoUrl,
        isLive: formData.isLive,
    };

    if (isEditMode && id) {
      updateArticle({ ...shared, id, publishedAt: formData.publishedAt || 'Just now', views: formData.views || 0 });
    } else {
      const newArticle: Article = {
        ...shared,
        id: makeId('article'),
        publishedAt: new Date().toISOString(),
        views: 0,
      };
      addArticle(newArticle);
    }

    setIsLoading(false);
    navigate(workspacePath);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-12">
      {/* Top Bar */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
              <div className="flex items-center gap-4">
                  <button onClick={() => navigate(workspacePath)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                      <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </button>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                      {isEditMode ? 'Edit Article' : 'Write New Article'}
                  </h1>
              </div>
              <div className="flex items-center gap-2">
                <button 
                    onClick={(e) => handleSubmit(e, 'draft')} 
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-70 font-medium text-sm"
                >
                    <Save className="w-4 h-4" /> Save Draft
                </button>
                
                {/* Main Action Button */}
                {user.role === 'admin' ? (
                     <button 
                        onClick={(e) => handleSubmit(e, 'published')} 
                        disabled={isLoading}
                        className="flex items-center gap-2 bg-ghana-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-70 font-medium text-sm"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Publish Now
                    </button>
                ) : (
                    <button 
                        onClick={(e) => handleSubmit(e, 'pending')} 
                        disabled={isLoading}
                        className="flex items-center gap-2 bg-ghana-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-70 font-medium text-sm"
                    >
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Submit for Review
                    </button>
                )}
              </div>
          </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <form className="space-y-8">
            
            {/* Status Banner */}
            {isEditMode && formData.status && (
                 <div className={`p-4 rounded-lg flex items-center justify-between ${
                     formData.status === 'published' ? 'bg-green-50 text-green-800' :
                     formData.status === 'rejected' ? 'bg-red-50 text-red-800' :
                     formData.status === 'pending' ? 'bg-yellow-50 text-yellow-800' :
                     'bg-gray-100 text-gray-800'
                 }`}>
                     <span className="font-bold text-sm uppercase">Current Status: {formData.status}</span>
                     {formData.status === 'pending' && user.role === 'admin' && (
                         <span className="text-xs">This article is waiting for your approval.</span>
                     )}
                 </div>
            )}

            {formData.sourceName && (
                 <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-sm text-blue-900 dark:text-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                       <p className="font-semibold">Publisher brief from {formData.sourceName}</p>
                       <p className="text-xs mt-1">Attribution and the original link stay with this story. Add your own reporting or local context before publishing.</p>
                    </div>
                    {formData.sourceUrl && (
                       <SourceLink
                          url={formData.sourceUrl}
                          label="Copy original source"
                          className="inline-flex items-center gap-1 font-semibold hover:underline whitespace-nowrap"
                       />
                    )}
                 </div>
             )}

             {/* Main Editor */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 md:p-8 shadow-sm">
                
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Headline</label>
                        <input 
                            type="text" 
                            name="title" 
                            value={formData.title} 
                            onChange={handleChange}
                            required
                            className="w-full text-2xl md:text-3xl font-bold border-b border-gray-200 dark:border-gray-700 bg-transparent py-2 focus:outline-none focus:border-ghana-red placeholder-gray-300 dark:text-white"
                            placeholder="Type your headline here..." 
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                            <select 
                                name="category" 
                                value={formData.category} 
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow"
                            >
                                {Object.values(Category).map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Author</label>
                            <input 
                                type="text" 
                                name="author" 
                                value={formData.author} 
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Featured Image</label>
                        <div 
                            className={`border-2 border-dashed rounded-lg p-8 transition-colors text-center ${dragActive ? 'border-ghana-yellow bg-yellow-50 dark:bg-yellow-900/20' : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                             {formData.imageUrl ? (
                                <div className="relative group">
                                    <img src={formData.imageUrl} alt="Preview" className="w-full h-64 object-cover rounded-md" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-md">
                                        <button type="button" onClick={() => setFormData({...formData, imageUrl: ''})} className="text-white bg-red-600 px-4 py-2 rounded-md font-medium text-sm">Remove Image</button>
                                    </div>
                                </div>
                             ) : (
                                <div className="space-y-4">
                                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-400">
                                        <ImageIcon className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <label htmlFor="file-upload" className="cursor-pointer text-ghana-red font-semibold hover:underline">
                                            Click to upload
                                            <input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                                        </label>
                                        <span className="text-gray-500 dark:text-gray-400"> or drag and drop</span>
                                    </div>
                                    <p className="text-xs text-gray-400">SVG, PNG, JPG or GIF (max. 10MB)</p>
                                    <div className="flex items-center gap-2 justify-center">
                                         <span className="text-xs text-gray-400 uppercase">OR</span>
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="Paste image URL directly" 
                                        className="w-full md:w-2/3 mx-auto text-sm p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 dark:text-white"
                                        onBlur={(e) => setFormData({...formData, imageUrl: e.target.value})}
                                    />
                                </div>
                             )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Short Excerpt (SEO Description)</label>
                        <textarea 
                            name="excerpt" 
                            rows={3}
                            value={formData.excerpt} 
                            onChange={handleChange}
                            required
                            className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm"
                            placeholder="Brief summary of the article..."
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Main Content</label>
                        <textarea 
                            name="content" 
                            rows={15}
                            value={formData.content} 
                            onChange={handleChange}
                            required
                            className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-base leading-relaxed font-serif"
                            placeholder="Write your story here..."
                        ></textarea>
                    </div>
                    
                    <div className="flex items-center gap-2">
                         <input 
                            type="checkbox" 
                            id="trending" 
                            name="trending" 
                            checked={formData.trending} 
                            onChange={handleChange}
                            className="w-4 h-4 text-ghana-red rounded border-gray-300 focus:ring-ghana-red"
                         />
                         <label htmlFor="trending" className="text-sm font-medium text-gray-700 dark:text-gray-300">Mark as Trending Story</label>
                    </div>
                </div>
            </div>
        </form>
      </div>
    </div>
  );
};

export default ArticleEditor;