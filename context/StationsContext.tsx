import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import {
  fetchGhanaRadioStations,
  fetchTrendingStations,
  fetchTopVotedStations,
  fetchCuratedStations,
  incrementStationClicks,
  RadioStation,
  GHANA_REGIONS,
} from '../services/radioBrowserService';
import { CURATED_GHANA_RADIO } from '../constants';
import { fetchGhanaTVChannels, TVChannel, TVDirectory } from '../services/tvDirectoryService';

const FAVORITES_KEY = 'lutterme_favorite_stations';
const VOLUME_KEY = 'lutterme_radio_volume';

interface NowPlayingInfo {
  station: RadioStation | null;
  isPlaying: boolean;
  volume: number;
  duration: number;
}

interface StationsContextType {
  radioStations: RadioStation[];
  featuredRadio: RadioStation[];
  trendingRadio: RadioStation[];
  topVotedRadio: RadioStation[];
  selectedRegion: string;
  regions: typeof GHANA_REGIONS;
  nowPlaying: NowPlayingInfo;
  tvChannels: TVChannel[];
  tvDirectory: TVDirectory | null;
  favorites: string[];
  isLoadingRadio: boolean;
  isLoadingFeatured: boolean;
  isLoadingTV: boolean;
  error: string | null;
  tvError: string | null;
  setRegion: (region: string) => void;
  playStation: (station: RadioStation) => void;
  stopStation: () => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  toggleFavorite: (id: string) => void;
  refreshStations: (force?: boolean) => Promise<void>;
  refreshTV: (force?: boolean) => Promise<void>;
}

const StationsContext = createContext<StationsContextType | undefined>(undefined);

const readStringArray = (key: string): string[] => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
};

const readVolume = (): number => {
  const stored = localStorage.getItem(VOLUME_KEY);
  if (stored === null) return 80;
  const value = Number(stored);
  return Number.isFinite(value) && value >= 0 && value <= 100 ? value : 80;
};

export const StationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [radioStations, setRadioStations] = useState<RadioStation[]>([]);
  const [featuredRadio, setFeaturedRadio] = useState<RadioStation[]>([]);
  const [trendingRadio, setTrendingRadio] = useState<RadioStation[]>([]);
  const [topVotedRadio, setTopVotedRadio] = useState<RadioStation[]>([]);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [tvChannels, setTvChannels] = useState<TVChannel[]>([]);
  const [tvDirectory, setTvDirectory] = useState<TVDirectory | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => readStringArray(FAVORITES_KEY));
  const [nowPlaying, setNowPlaying] = useState<NowPlayingInfo>({
    station: null,
    isPlaying: false,
    volume: readVolume(),
    duration: 0,
  });
  const [isLoadingRadio, setIsLoadingRadio] = useState(false);
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(false);
  const [isLoadingTV, setIsLoadingTV] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tvError, setTvError] = useState<string | null>(null);

  const refreshStations = useCallback(async (force = false) => {
    setIsLoadingRadio(true);
    setIsLoadingFeatured(true);
    setError(null);

    try {
      const [stations, trending, topVoted, featured] = await Promise.all([
        fetchGhanaRadioStations(force),
        fetchTrendingStations(),
        fetchTopVotedStations(),
        fetchCuratedStations(CURATED_GHANA_RADIO.map(station => station.radioBrowserName)),
      ]);

      setRadioStations(stations);
      setTrendingRadio(trending);
      setTopVotedRadio(topVoted);
      setFeaturedRadio(featured.length > 0 ? featured : trending.slice(0, 8));
    } catch (err) {
      console.error('Could not load Ghana radio stations:', err);
      setError('Radio Browser is unavailable right now. Try again, or use the official NCA register below.');
    } finally {
      setIsLoadingRadio(false);
      setIsLoadingFeatured(false);
    }
  }, []);

  const refreshTV = useCallback(async (force = false) => {
    setIsLoadingTV(true);
    setTvError(null);
    try {
      const directory = await fetchGhanaTVChannels(force);
      setTvDirectory(directory);
      setTvChannels(directory.channels);
      if (!directory.communityAvailable) {
        setTvError('Public HLS streams could not be loaded. Official broadcaster channels are still available.');
      }
    } catch (err) {
      console.error('Could not load the Ghana TV directory:', err);
      setTvError('The TV directory is unavailable right now. Try again in a moment.');
    } finally {
      setIsLoadingTV(false);
    }
  }, []);

  useEffect(() => {
    refreshStations();
    refreshTV();
  }, [refreshStations, refreshTV]);

  const playStation = useCallback((station: RadioStation) => {
    setNowPlaying(previous => ({
      station,
      isPlaying: true,
      volume: previous.volume,
      duration: 0,
    }));
    void incrementStationClicks(station.id);
  }, []);

  const stopStation = useCallback(() => {
    setNowPlaying(previous => ({ ...previous, isPlaying: false }));
  }, []);

  const setIsPlaying = useCallback((playing: boolean) => {
    setNowPlaying(previous => ({ ...previous, isPlaying: playing }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    const safeVolume = Math.min(100, Math.max(0, volume));
    localStorage.setItem(VOLUME_KEY, String(safeVolume));
    setNowPlaying(previous => ({ ...previous, volume: safeVolume }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(previous => {
      const next = previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<StationsContextType>(() => ({
    radioStations,
    featuredRadio,
    trendingRadio,
    topVotedRadio,
    selectedRegion,
    regions: GHANA_REGIONS,
    nowPlaying,
    tvChannels,
    tvDirectory,
    favorites,
    isLoadingRadio,
    isLoadingFeatured,
    isLoadingTV,
    error,
    tvError,
    setRegion: setSelectedRegion,
    playStation,
    stopStation,
    setIsPlaying,
    setVolume,
    toggleFavorite,
    refreshStations,
    refreshTV,
  }), [
    radioStations,
    featuredRadio,
    trendingRadio,
    topVotedRadio,
    selectedRegion,
    nowPlaying,
    tvChannels,
    tvDirectory,
    favorites,
    isLoadingRadio,
    isLoadingFeatured,
    isLoadingTV,
    error,
    tvError,
    playStation,
    stopStation,
    setIsPlaying,
    setVolume,
    toggleFavorite,
    refreshStations,
    refreshTV,
  ]);

  return <StationsContext.Provider value={value}>{children}</StationsContext.Provider>;
};

export const useStations = (): StationsContextType => {
  const context = useContext(StationsContext);
  if (context === undefined) {
    throw new Error('useStations must be used within a StationsProvider');
  }
  return context;
};
