import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { 
  fetchGhanaChannels, 
  fetchChannelsByCategory, 
  searchChannels, 
  fetchCountries,
  fetchCategories,
  ChannelWithStream,
  IPTVCountry,
  IPTVCategory 
} from '../services/iptvService';

interface IPTVContextType {
  channels: ChannelWithStream[];
  countries: IPTVCountry[];
  categories: IPTVCategory[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refreshChannels: () => Promise<void>;
  searchChannelsQuery: (query: string) => Promise<void>;
  getChannelsByCategory: (category: string) => Promise<ChannelWithStream[]>;
}

const IPTVContext = createContext<IPTVContextType | undefined>(undefined);

export const IPTVProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [channels, setChannels] = useState<ChannelWithStream[]>([]);
  const [countries, setCountries] = useState<IPTVCountry[]>([]);
  const [categories, setCategories] = useState<IPTVCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refreshChannels = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const [ghanaChannels, countriesData, categoriesData] = await Promise.all([
        fetchGhanaChannels(),
        fetchCountries(),
        fetchCategories()
      ]);
      
      setChannels(ghanaChannels);
      setCountries(countriesData);
      setCategories(categoriesData);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to load TV channels. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchChannelsQuery = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const results = await searchChannels(query);
      setChannels(results);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Search failed. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getChannelsByCategory = useCallback(async (category: string): Promise<ChannelWithStream[]> => {
    try {
      return await fetchChannelsByCategory(category);
    } catch (err) {
      console.error(err);
      return [];
    }
  }, []);

  useEffect(() => {
    refreshChannels();
  }, [refreshChannels]);

  return (
    <IPTVContext.Provider value={{
      channels,
      countries,
      categories,
      isLoading,
      error,
      lastUpdated,
      refreshChannels,
      searchChannelsQuery,
      getChannelsByCategory
    }}>
      {children}
    </IPTVContext.Provider>
  );
};

export const useIPTV = () => {
  const context = useContext(IPTVContext);
  if (context === undefined) {
    throw new Error('useIPTV must be used within an IPTVProvider');
  }
  return context;
};
