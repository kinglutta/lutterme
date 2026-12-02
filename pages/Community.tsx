import React, { useState } from 'react';
import { useForum } from '../context/ForumContext';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, ThumbsUp, Pin, Eye, Plus } from 'lucide-react';
import { SEOHead, defaultMeta } from '../services/seo';

const Community: React.FC = () => {
  const { categories, topics, getTopicsByCategory } = useForum();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredTopics = activeCategory 
    ? getTopicsByCategory(activeCategory)
    : topics;

  return (
    <div className="container mx-auto px-4 py-8">
      <SEOHead
        title="Community Forums | LUTTERME"
        description="Join the LUTTERME community: discuss Ghana news, sports, entertainment and diaspora life with readers at home and abroad."
        path="/community"
        image={defaultMeta.image}
        type="website"
      />
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-2">LUTTERME Community</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">Join the conversation. Connect with Ghanaians home and abroad.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-4 sticky top-4">
            <Link 
              to="/community/new" 
              className="w-full bg-ghana-green text-white font-bold py-2.5 px-4 rounded-lg mb-4 hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Topic
            </Link>
            
            <nav className="space-y-1">
              <button
                onClick={() => setActiveCategory(null)}
                className={`w-full px-3 py-2.5 rounded-lg text-left transition-colors ${
                  activeCategory === null 
                    ? 'bg-ghana-red text-white' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                All Topics
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full px-3 py-2.5 rounded-lg text-left transition-colors ${
                    activeCategory === cat.id 
                      ? 'bg-ghana-red text-white' 
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="mr-2">{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Topics List */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex justify-between font-semibold text-gray-600 dark:text-gray-300 text-sm">
              <span>Topic</span>
              <span className="hidden md:inline">Replies / Views</span>
            </div>
            
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredTopics.length > 0 ? (
                filteredTopics.map(topic => {
                  const category = categories.find(c => c.id === topic.categoryId);
                  const replyCount = topic.replies.length;
                  
                  return (
                    <Link 
                      key={topic.id} 
                      to={`/community/topic/${topic.id}`}
                      className="block p-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-2">
                          {topic.isPinned && (
                            <span className="text-blue-500"><Pin className="w-4 h-4" /></span>
                          )}
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">{topic.title}</h3>
                            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                              <span className="bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300">
                                {category?.icon} {category?.name}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" /> {topic.authorName}
                              </span>
                              <span>{topic.createdAt}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-4 text-gray-400 dark:text-gray-500">
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" /> {replyCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" /> {topic.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="w-4 h-4" /> {topic.likes}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                  {activeCategory ? 'No topics in this category yet.' : 'No topics found. Be the first to start a discussion!'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Community;
