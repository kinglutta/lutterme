import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useArticles } from '../context/ArticleContext';
import { Category, Article } from '../types';
import { Upload, Send, Loader2, MapPin, Type, FileText, Image as ImageIcon, Info } from 'lucide-react';
import { makeId } from '../utils/storage';
import { createAnimatedArtwork } from '../services/articleArtwork';

const SubmitStory: React.FC = () => {
  const { user } = useAuth();
  const { addArticle } = useArticles();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  
  const [formData, setFormData] = useState({
    title: '',
    category: Category.News,
    location: '',
    content: ''
  });

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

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
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFileName(e.dataTransfer.files[0].name);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setFileName(e.target.files[0].name);
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const newArticle: Article = {
      id: makeId('story'),
      title: formData.title.trim(),
      content: formData.content.trim(),
      excerpt:
        formData.content.substring(0, 150) + (formData.content.length > 150 ? '...' : ''),
      category: formData.category,
      author: user.name,
      authorId: user.id,
      publishedAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      location: formData.location.trim() || undefined,
      // There is no upload backend; use generated artwork, not stock photos.
      imageUrl: createAnimatedArtwork(formData.category, formData.title || 'citizen-story'),
      views: 0,
      status: 'pending',
      trending: false,
    };

    addArticle(newArticle);
    setIsLoading(false);
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Citizen Reporter</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Share your story with the world. Be the voice of your community.</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="bg-ghana-black p-4 text-white flex items-center gap-2 text-sm font-medium">
                <Info className="w-4 h-4 text-ghana-yellow" />
                All submissions are reviewed by our editorial team before publication.
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
                
                {/* Title */}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Headline</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Type className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            name="title"
                            id="title"
                            required
                            className="focus:ring-ghana-yellow focus:border-ghana-yellow block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-md p-3"
                            placeholder="Enter a catchy headline"
                            value={formData.title}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Category */}
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                        <select
                            id="category"
                            name="category"
                            className="block w-full pl-3 pr-10 py-3 text-base border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-ghana-yellow focus:border-ghana-yellow sm:text-sm rounded-md"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            {Object.values(Category).map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Location */}
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location (Optional)</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <MapPin className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                name="location"
                                id="location"
                                className="focus:ring-ghana-yellow focus:border-ghana-yellow block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-md p-3"
                                placeholder="e.g. Kumasi, Ashanti Region"
                                value={formData.location}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div>
                    <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Story Content</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                            <FileText className="h-5 w-5 text-gray-400" />
                        </div>
                        <textarea
                            id="content"
                            name="content"
                            rows={8}
                            required
                            className="focus:ring-ghana-yellow focus:border-ghana-yellow block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-md p-3"
                            placeholder="Write your story here..."
                            value={formData.content}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Featured Image</label>
                    <div 
                        className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md transition-colors ${dragActive ? 'border-ghana-yellow bg-yellow-50 dark:bg-yellow-900/20' : 'border-gray-300 dark:border-gray-700'}`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <div className="space-y-1 text-center">
                            {fileName ? (
                                <div className="flex flex-col items-center">
                                    <ImageIcon className="mx-auto h-12 w-12 text-ghana-green" />
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{fileName}</p>
                                    <button type="button" onClick={() => setFileName('')} className="text-xs text-red-500 hover:text-red-700 mt-1">Remove</button>
                                </div>
                            ) : (
                                <>
                                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                    <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-ghana-red hover:text-red-500 focus-within:outline-none">
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, GIF up to 10MB</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center py-4 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-ghana-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-all disabled:opacity-70"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin" /> Submitting...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Send className="w-5 h-5" /> Submit Report
                            </div>
                        )}
                    </button>
                </div>

            </form>
        </div>
      </div>
    </div>
  );
};

export default SubmitStory;