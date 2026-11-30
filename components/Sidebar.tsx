import React from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../context/ArticleContext';
import NewsCard from './NewsCard';
import WeatherWidget from './WeatherWidget';
import ExchangeRateWidget from './ExchangeRateWidget';
import FootballWidget from './FootballWidget';
import { TrendingUp, MessageSquare } from 'lucide-react';

const Sidebar: React.FC = () => {
  const { publishedArticles } = useArticles();
  const trending = publishedArticles.filter(a => a.trending).slice(0, 4);

  return (
    <aside className="space-y-6">
      <WeatherWidget />
      <ExchangeRateWidget />
      <FootballWidget />

      <div className="glass-strong rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2 mb-5 border-b border-gray-100 dark:border-gray-800 pb-2">
          <TrendingUp className="w-5 h-5 text-ghana-red" />
          <h3 className="font-bold text-lg text-gray-900 dark:text-white uppercase tracking-wider text-xs">Trending in Ghana</h3>
        </div>
        <div className="space-y-1">
          {trending.length > 0 ? (
            trending.map(article => (
              <NewsCard key={article.id} article={article} variant="compact" />
            ))
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">No trending articles yet.</p>
          )}
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-5 border border-blue-100 dark:border-blue-800 glass-strong">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider text-xs">Community Voice</h3>
        </div>
        <p className="text-sm font-medium mb-4 text-gray-700 dark:text-gray-300 leading-relaxed">
          Should the government invest more in digital infrastructure or physical roads in the Northern sector?
        </p>
        <Link
          to="/community/new"
          className="block w-full py-2.5 text-center bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-800 rounded-lg text-sm hover:bg-blue-100 dark:hover:bg-gray-700 transition-colors text-blue-700 dark:text-blue-300 font-bold uppercase tracking-wider text-xs"
        >
          Join the conversation
        </Link>
      </div>

      <div className="h-40 w-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 glass-strong">
        <span className="text-gray-400 dark:text-gray-600 font-bold text-xs uppercase tracking-wider">Advertisement</span>
        <span className="text-xs text-gray-400 dark:text-gray-600">Supports local Ghanaian business</span>
      </div>
    </aside>
  );
};

export default Sidebar;
