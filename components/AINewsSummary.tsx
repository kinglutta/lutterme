import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, AlertCircle, Zap } from 'lucide-react';
import { generateNewsSummary, isAIConfigured } from '../services/geminiService';
import { useLiveNews } from '../context/LiveNewsContext';

const AINewsSummary: React.FC = () => {
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { liveArticles, isLoading: newsLoading } = useLiveNews();

  const aiAvailable = isAIConfigured();

  // Both the local brief and Gemini may return Markdown. The card is plain
  // text, so strip lightweight formatting before showing it.
  const asPlainText = (value: string): string =>
    value
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/[`_]/g, '')
      .trim();

  const generateSummary = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      if (liveArticles.length === 0) return;
      const headlines = liveArticles.slice(0, 5).map(a => a.title);
      const generatedSummary = await generateNewsSummary(headlines);
      setSummary(generatedSummary);
    } catch (err) {
      setError('Failed to generate summary. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <h3 className="font-bold text-gray-900 dark:text-white">AI News Summary</h3>
          <span className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-200 px-2 py-0.5 rounded-full">
            {aiAvailable ? 'Gemini' : 'Local brief'}
          </span>
        </div>
        <button
          onClick={generateSummary}
          disabled={isLoading || newsLoading || liveArticles.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Summarize
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm mb-4">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {summary ? (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-gray-700 dark:text-gray-300 whitespace-pre-line text-sm">
          {asPlainText(summary)}
        </div>
      ) : (
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          {newsLoading
            ? 'Loading headlines…'
            : liveArticles.length > 0
              ? `Click "Summarize" for a quick brief of ${liveArticles.length} live headlines.`
              : 'Headlines are temporarily unavailable. Try refreshing the live news feed.'}
        </p>
      )}
    </div>
  );
};

export default AINewsSummary;
