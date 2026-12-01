import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { ForumCategory, ForumTopic, ForumReply } from '../types';
import { makeId, readJSON, writeJSON } from '../utils/storage';

interface ForumContextType {
  categories: ForumCategory[];
  topics: ForumTopic[];
  getTopicsByCategory: (categoryId: string) => ForumTopic[];
  getTopic: (topicId: string) => ForumTopic | undefined;
  createTopic: (topic: Omit<ForumTopic, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'replies' | 'likes' | 'likedBy' | 'isPinned' | 'isLocked'>) => void;
  createReply: (topicId: string, reply: Omit<ForumReply, 'id' | 'topicId' | 'createdAt' | 'likes' | 'likedBy'>) => void;
  likeTopic: (topicId: string, userId: string) => void;
  likeReply: (topicId: string, replyId: string, userId: string) => void;
  incrementViews: (topicId: string) => void;
  pinTopic: (topicId: string) => void;
  lockTopic: (topicId: string) => void;
}

const ForumContext = createContext<ForumContextType | undefined>(undefined);

const STORAGE_KEY = 'lutterme_forum';

const DEFAULT_CATEGORIES: ForumCategory[] = [
  { id: 'politics', name: 'Politics', description: 'Discuss Ghanaian politics and governance', icon: '🏛️', topicCount: 0, postCount: 0 },
  { id: 'sports', name: 'Sports', description: 'Black Stars, Premier League, local sports', icon: '⚽', topicCount: 0, postCount: 0 },
  { id: 'entertainment', name: 'Entertainment', description: 'Music, movies, celebrity news', icon: '🎬', topicCount: 0, postCount: 0 },
  { id: 'tech', name: 'Technology', description: 'Tech news, startups, digital life', icon: '💻', topicCount: 0, postCount: 0 },
  { id: 'business', name: 'Business & Economy', description: 'Market trends, entrepreneurship', icon: '📈', topicCount: 0, postCount: 0 },
  { id: 'diaspora', name: 'Diaspora Connect', description: 'Connect with Ghanaians worldwide', icon: '🌍', topicCount: 0, postCount: 0 },
  { id: 'general', name: 'General Discussion', description: 'Anything and everything', icon: '💬', topicCount: 0, postCount: 0 },
];

const DEFAULT_TOPICS: ForumTopic[] = [
  {
    id: 't1',
    title: '2024 Election Predictions',
    content: 'What are your predictions for the upcoming 2024 elections? Which party do you think will win and why? Let us have a respectful discussion about the political landscape in Ghana.',
    authorId: 'u-1',
    authorName: 'Kwesi_P',
    categoryId: 'politics',
    createdAt: '15 Jan 2024',
    updatedAt: '15 Jan 2024',
    views: 1245,
    replies: [
      {
        id: 'r1',
        topicId: 't1',
        content: 'I think this election will be very close. Both parties have strong support bases.',
        authorId: 'u-2',
        authorName: 'Ama_Accra',
        createdAt: '16 Jan 2024',
        likes: 12,
        likedBy: []
      }
    ],
    isPinned: true,
    isLocked: false,
    likes: 45,
    likedBy: []
  },
  {
    id: 't2',
    title: 'Best Jollof: Ghana vs Nigeria Debate',
    content: 'The age-old debate continues! Which country makes the best Jollof rice? Share your thoughts, recipes, and experiences. Let\'s settle this once and for all!',
    authorId: 'u-3',
    authorName: 'Adwoa_Cooks',
    categoryId: 'entertainment',
    createdAt: '10 Jan 2024',
    updatedAt: '12 Jan 2024',
    views: 3420,
    replies: [],
    isPinned: false,
    isLocked: false,
    likes: 89,
    likedBy: []
  },
  {
    id: 't3',
    title: 'Tech Startups in Accra: Networking',
    content: 'Looking to connect with fellow tech entrepreneurs in Accra. Share your startup ideas, find co-founders, or just network with like-minded individuals.',
    authorId: 'u-4',
    authorName: 'Dev_Kojo',
    categoryId: 'tech',
    createdAt: '18 Jan 2024',
    updatedAt: '18 Jan 2024',
    views: 567,
    replies: [],
    isPinned: false,
    isLocked: false,
    likes: 23,
    likedBy: []
  },
  {
    id: 't4',
    title: 'Black Stars Performance Analysis',
    content: 'Let\'s analyze the recent performance of the Black Stars. What needs to change? Who should be called up? Share your tactical analysis.',
    authorId: 'u-5',
    authorName: 'Coach_Obeng',
    categoryId: 'sports',
    createdAt: '20 Jan 2024',
    updatedAt: '20 Jan 2024',
    views: 890,
    replies: [],
    isPinned: false,
    isLocked: false,
    likes: 34,
    likedBy: []
  },
  {
    id: 't5',
    title: 'Living in Ghana as a Diasporan',
    content: 'For those who have moved back to Ghana from abroad, what has your experience been like? Share tips, challenges, and success stories.',
    authorId: 'u-6',
    authorName: 'Returnee_Akosua',
    categoryId: 'diaspora',
    createdAt: '22 Jan 2024',
    updatedAt: '22 Jan 2024',
    views: 456,
    replies: [],
    isPinned: false,
    isLocked: false,
    likes: 28,
    likedBy: []
  }
];

export const ForumProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [categories] = useState<ForumCategory[]>(DEFAULT_CATEGORIES);
  const [topics, setTopics] = useState<ForumTopic[]>(() => {
    const stored = readJSON<unknown>(STORAGE_KEY + '_topics', null);
    return Array.isArray(stored) ? (stored as ForumTopic[]) : DEFAULT_TOPICS;
  });

  useEffect(() => {
    writeJSON(STORAGE_KEY + '_topics', topics);
  }, [topics]);

  const getTopicsByCategory = (categoryId: string) => {
    return topics.filter(t => t.categoryId === categoryId);
  };

  const getTopic = (topicId: string) => {
    return topics.find(t => t.id === topicId);
  };

  const createTopic = (topicData: Omit<ForumTopic, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'replies' | 'likes' | 'likedBy' | 'isPinned' | 'isLocked'>) => {
    const now = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const newTopic: ForumTopic = {
      ...topicData,
      id: makeId('t'),
      createdAt: now,
      updatedAt: now,
      views: 0,
      replies: [],
      isPinned: false,
      isLocked: false,
      likes: 0,
      likedBy: []
    };
    setTopics(prev => [newTopic, ...prev]);
  };

  const createReply = (topicId: string, replyData: Omit<ForumReply, 'id' | 'topicId' | 'createdAt' | 'likes' | 'likedBy'>) => {
    const now = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const newReply: ForumReply = {
      ...replyData,
      topicId,
      id: makeId('r'),
      createdAt: now,
      likes: 0,
      likedBy: []
    };
    setTopics(prev => prev.map(t => 
      t.id === topicId 
        ? { ...t, replies: [...t.replies, newReply], updatedAt: now }
        : t
    ));
  };

  const likeTopic = (topicId: string, userId: string) => {
    setTopics(prev => prev.map(t => {
      if (t.id === topicId) {
        const hasLiked = t.likedBy.includes(userId);
        return {
          ...t,
          likes: hasLiked ? t.likes - 1 : t.likes + 1,
          likedBy: hasLiked ? t.likedBy.filter(id => id !== userId) : [...t.likedBy, userId]
        };
      }
      return t;
    }));
  };

  const likeReply = (topicId: string, replyId: string, userId: string) => {
    setTopics(prev => prev.map(t => {
      if (t.id === topicId) {
        return {
          ...t,
          replies: t.replies.map(r => {
            if (r.id === replyId) {
              const hasLiked = r.likedBy.includes(userId);
              return {
                ...r,
                likes: hasLiked ? r.likes - 1 : r.likes + 1,
                likedBy: hasLiked ? r.likedBy.filter(id => id !== userId) : [...r.likedBy, userId]
              };
            }
            return r;
          })
        };
      }
      return t;
    }));
  };

  const incrementViews = (topicId: string) => {
    setTopics(prev => prev.map(t => 
      t.id === topicId ? { ...t, views: t.views + 1 } : t
    ));
  };

  const pinTopic = (topicId: string) => {
    setTopics(prev => prev.map(t => 
      t.id === topicId ? { ...t, isPinned: !t.isPinned } : t
    ));
  };

  const lockTopic = (topicId: string) => {
    setTopics(prev => prev.map(t => 
      t.id === topicId ? { ...t, isLocked: !t.isLocked } : t
    ));
  };

  return (
    <ForumContext.Provider value={{
      categories,
      topics,
      getTopicsByCategory,
      getTopic,
      createTopic,
      createReply,
      likeTopic,
      likeReply,
      incrementViews,
      pinTopic,
      lockTopic
    }}>
      {children}
    </ForumContext.Provider>
  );
};

export const useForum = () => {
  const context = useContext(ForumContext);
  if (context === undefined) {
    throw new Error('useForum must be used within a ForumProvider');
  }
  return context;
};
