import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchExchangeRates, ExchangeRateData } from '../services/exchangeRateService';

const ExchangeRateWidget: React.FC = () => {
  const [data, setData] = useState<ExchangeRateData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const loadRates = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      setData(await fetchExchangeRates());
    } catch (error) {
      console.error('Could not load exchange rates:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates();

    const interval = setInterval(loadRates, 60000 * 30);
    return () => clearInterval(interval);
  }, [loadRates]);

  const displayRates = data?.rates.slice(0, 5) || [];
  const firstRate = displayRates[0]?.rate;
  const inverseRate =
    firstRate && Number.isFinite(firstRate) && firstRate > 0 ? (1 / firstRate).toFixed(4) : null;

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">💱</span>
          <h3 className="font-bold text-gray-900 dark:text-white">Exchange Rates</h3>
        </div>
        <button 
          onClick={loadRates}
          disabled={isLoading}
          className="p-1.5 hover:bg-green-100 dark:hover:bg-green-800 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-green-600 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3 mb-3 text-center">
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Base Currency</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">₵1 GHS</div>
        <div className="text-xs text-gray-500">Ghana Cedi</div>
      </div>

      <div className="space-y-2">
        {displayRates.map((rate) => (
          <div 
            key={rate.code}
            className="flex items-center justify-between bg-white/50 dark:bg-gray-800/50 rounded-lg p-3"
          >
            <div>
              <div className="font-medium text-gray-900 dark:text-white">{rate.code}</div>
              <div className="text-xs text-gray-500">{rate.name}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-gray-900 dark:text-white">
                {rate.rate.toFixed(4)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {inverseRate && (
        <div className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
          1 GHS = {inverseRate} {displayRates[0]?.code}
        </div>
      )}

      {data && (
        <div className="mt-2 text-xs text-gray-400 text-center">
          Updated: {data.lastUpdated.toLocaleTimeString('en-GB', {
            timeZone: 'Africa/Accra',
            hour: '2-digit',
            minute: '2-digit',
          })} (Accra)
        </div>
      )}

      {!data && !isLoading && (
        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center">
          {hasError ? 'Rates are temporarily unavailable.' : 'Loading rates…'}
        </p>
      )}

      <div className="mt-3 border-t border-green-200 dark:border-green-700 pt-2 text-[10px] text-gray-400 text-center">
        Rates by{' '}
        <a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener noreferrer" className="hover:text-green-600">
          exchangerate-api.com
        </a>
      </div>
    </div>
  );
};

export default ExchangeRateWidget;
