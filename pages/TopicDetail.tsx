import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useForum } from '../context/ForumContext';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, ThumbsUp, Eye, Pin, Lock, ArrowLeft, Send, Clock, User } from 'lucide-react';

const TopicDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getTopic, createReply, likeTopic, likeReply, incrementViews, pinTopic, lockTopic } = useForum();
  const { user } = useAuth();
  const [replyContent, setReplyContent] = useState('');
  const countedTopicRef = useRef<string | null>(null);

  const topic = getTopic(id || '');
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (topic && countedTopicRef.current !== topic.id) {
      countedTopicRef.current = topic.id;
      incrementViews(topic.id);
    }
  }, [id, topic, incrementViews]);

  if (!topic) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300">Topic not found</h2>
        <Link to="/community" className="text-ghana-red hover:underline mt-4 inline-block">Back to Community</Link>
      </div>
    );
  }

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !user) return;

    createReply(topic.id, {
      content: replyContent,
      authorId: user.id,
      authorName: user.name
    });
    setReplyContent('');
  };

  const handleLikeTopic = () => {
    if (user) {
      likeTopic(topic.id, user.id);
    }
  };

  const handleLikeReply = (replyId: string) => {
    if (user) {
      likeReply(topic.id, replyId, user.id);
    }
  };

  const hasLikedTopic = user && topic.likedBy.includes(user.id);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link to="/community" className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-ghana-red mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Community
      </Link>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            {topic.isPinned && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                <Pin className="w-3 h-3" /> Pinned
              </span>
            )}
            {topic.isLocked && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">
                <Lock className="w-3 h-3" /> Locked
              </span>
            )}
            {isAdmin && (
              <div className="flex items-center gap-2 ml-auto">
                <button 
                  onClick={() => pinTopic(topic.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors ${
                    topic.isPinned 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-blue-100 hover:text-blue-700'
                  }`}
                  title={topic.isPinned ? 'Unpin topic' : 'Pin topic'}
                >
                  <Pin className="w-3 h-3" /> {topic.isPinned ? 'Unpin' : 'Pin'}
                </button>
                <button 
                  onClick={() => lockTopic(topic.id)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors ${
                    topic.isLocked 
                      ? 'bg-red-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-red-100 hover:text-red-700'
                  }`}
                  title={topic.isLocked ? 'Unlock topic' : 'Lock topic'}
                >
                  <Lock className="w-3 h-3" /> {topic.isLocked ? 'Unlock' : 'Lock'}
                </button>
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{topic.title}</h1>
          
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-ghana-yellow rounded-full flex items-center justify-center font-bold text-ghana-black">
                {topic.authorName.charAt(0)}
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{topic.authorName}</span>
            </div>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {topic.createdAt}</span>
            <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {topic.views}</span>
          </div>
        </div>

        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">{topic.content}</p>
          
          <div className="mt-6 flex items-center gap-4">
            <button 
              onClick={handleLikeTopic}
              disabled={!user}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                hasLikedTopic 
                  ? 'bg-ghana-red text-white' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              } ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <ThumbsUp className="w-4 h-4" /> {topic.likes}
            </button>
          </div>
        </div>

        {/* Replies Section */}
        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Replies ({topic.replies.length})
          </h3>

          {topic.replies.length > 0 ? (
            <div className="space-y-6">
              {topic.replies.map((reply, index) => {
                const hasLiked = user && reply.likedBy.includes(user.id);
                return (
                  <div key={reply.id} className="flex gap-4">
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 shrink-0">
                      {reply.authorName.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900 dark:text-white">{reply.authorName}</span>
                        <span className="text-xs text-gray-400">{reply.createdAt}</span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-3">{reply.content}</p>
                      <button 
                        onClick={() => handleLikeReply(reply.id)}
                        disabled={!user}
                        className={`flex items-center gap-1 text-sm ${
                          hasLiked ? 'text-ghana-red' : 'text-gray-400 hover:text-ghana-red'
                        } ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <ThumbsUp className="w-3 h-3" /> {reply.likes}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No replies yet. Be the first to respond!</p>
          )}
        </div>

        {/* Reply Form */}
        {!topic.isLocked ? (
          user ? (
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-800">
              <form onSubmit={handleReply}>
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write your reply..."
                  className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow min-h-[100px]"
                  required
                />
                <div className="flex justify-end mt-4">
                  <button 
                    type="submit"
                    disabled={!replyContent.trim()}
                    className="flex items-center gap-2 px-6 py-2.5 bg-ghana-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" /> Post Reply
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-800 text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">Sign in to join the discussion</p>
              <div className="flex gap-4 justify-center">
                <Link to="/signin" className="px-6 py-2 bg-ghana-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors">
                  Sign In
                </Link>
                <Link to="/signup" className="px-6 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                  Create Account
                </Link>
              </div>
            </div>
          )
        ) : (
          <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-800 text-center">
            <Lock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 dark:text-gray-400">This topic is locked. No new replies can be posted.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicDetail;
