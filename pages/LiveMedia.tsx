import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  ExternalLink,
  Heart,
  Info,
  Loader2,
  MapPin,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Signal,
  SlidersHorizontal,
  TrendingUp,
  Tv,
  X,
} from 'lucide-react';
import { useStations } from '../context/StationsContext';
import { RadioStation } from '../services/radioBrowserService';
import { TVChannel } from '../services/tvDirectoryService';
import NowPlaying from '../components/NowPlaying';
import TVPlayer from '../components/TVPlayer';
import MediaLogo from '../components/MediaLogo';
import AINewsSummary from '../components/AINewsSummary';

type RadioSort = 'featured' | 'popular' | 'votes' | 'name' | 'quality';
type TVSort = 'featured' | 'name' | 'official';

const NCA_FM_REGISTER = 'https://nca.org.gh/wp-content/uploads/2026/08/Authorised-FM-Station-Q2-2026.pdf';
const NCA_TV_REGISTER = 'https://nca.org.gh/wp-content/uploads/2026/08/Authorised-TV-Station-Q2-2026.pdf';

const PAGE_SIZE = 24;

const tabButton = (active: boolean) =>
  `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all ${
    active
      ? 'bg-ghana-red text-white shadow-md'
      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
  }`;

const filterSelect =
  'w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-ghana-red';

const LiveMedia: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'radio' | 'tv'>('radio');
  const [radioQuery, setRadioQuery] = useState('');
  const [radioCategory, setRadioCategory] = useState('All');
  const [radioSort, setRadioSort] = useState<RadioSort>('featured');
  const [radioFavoritesOnly, setRadioFavoritesOnly] = useState(false);
  const [radioVisible, setRadioVisible] = useState(PAGE_SIZE);
  const [tvQuery, setTvQuery] = useState('');
  const [tvSource, setTvSource] = useState<'all' | 'official' | 'community'>('all');
  const [tvCategory, setTvCategory] = useState('All');
  const [tvSort, setTvSort] = useState<TVSort>('featured');
  const [tvFavoritesOnly, setTVTavoritesOnly] = useState(false);
  const [tvVisible, setTvVisible] = useState(PAGE_SIZE);
  const [selectedTV, setSelectedTV] = useState<TVChannel | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const {
    radioStations,
    featuredRadio,
    trendingRadio,
    topVotedRadio,
    selectedRegion,
    regions,
    nowPlaying,
    tvChannels,
    tvDirectory,
    favorites,
    isLoadingRadio,
    isLoadingTV,
    error,
    tvError,
    setRegion,
    playStation,
    setIsPlaying,
    setVolume,
    toggleFavorite,
    refreshStations,
    refreshTV,
  } = useStations();

  // Keep a sensible default channel selected once the directory resolves.
  useEffect(() => {
    if (selectedTV || tvChannels.length === 0) return;
    const preferred = tvChannels.find(channel => channel.source === 'official' && channel.embedUrl);
    setSelectedTV(preferred || tvChannels[0]);
  }, [tvChannels, selectedTV]);

  // A single audio element owns playback; context keeps the station/state for the UI.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const station = nowPlaying.station;
    if (!station) {
      audio.pause();
      return;
    }

    if (audio.src !== station.streamUrl) {
      audio.src = station.streamUrl;
      audio.load();
    }
    audio.volume = nowPlaying.volume / 100;

    if (nowPlaying.isPlaying) {
      audio.play()
        .then(() => setAudioError(null))
        .catch(() => {
          setAudioError('This stream could not be played here. Try the station website or open the stream link.');
          setIsPlaying(false);
        });
    } else {
      audio.pause();
    }
  }, [
    nowPlaying.station?.id,
    nowPlaying.station?.streamUrl,
    nowPlaying.isPlaying,
    nowPlaying.volume,
    setIsPlaying,
  ]);

  const radioCategories = useMemo(() => {
    const values = Array.from(new Set(radioStations.map(station => station.category))).sort((a, b) => a.localeCompare(b));
    return ['All', ...values];
  }, [radioStations]);

  const tvCategories = useMemo(() => {
    const values = Array.from(new Set(tvChannels.map(channel => channel.category))).sort((a, b) => a.localeCompare(b));
    return ['All', ...values];
  }, [tvChannels]);

  const filteredRadio = useMemo(() => {
    const needle = radioQuery.trim().toLowerCase();
    const featuredOrder = new Map(featuredRadio.map((station, index) => [station.id, index]));

    const result = radioStations.filter(station => {
      const haystack = [
        station.name,
        station.category,
        station.region,
        station.language,
        station.tags.join(' '),
      ].join(' ').toLowerCase();
      return (
        (!needle || haystack.includes(needle)) &&
        (!selectedRegion || station.region === selectedRegion) &&
        (radioCategory === 'All' || station.category === radioCategory) &&
        (!radioFavoritesOnly || favorites.includes(station.id))
      );
    });

    return result.sort((a, b) => {
      switch (radioSort) {
        case 'popular': return b.clickCount - a.clickCount;
        case 'votes': return b.votes - a.votes;
        case 'quality': return b.bitrate - a.bitrate || b.votes - a.votes;
        case 'name': return a.name.localeCompare(b.name);
        default: {
          const aRank = featuredOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER;
          const bRank = featuredOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER;
          return aRank - bRank || b.clickCount - a.clickCount;
        }
      }
    });
  }, [radioStations, radioQuery, selectedRegion, radioCategory, radioFavoritesOnly, favorites, featuredRadio, radioSort]);

  const filteredTV = useMemo(() => {
    const needle = tvQuery.trim().toLowerCase();

    const result = tvChannels.filter(channel => {
      const haystack = `${channel.name} ${channel.category} ${channel.region} ${channel.language} ${channel.source}`.toLowerCase();
      return (
        (!needle || haystack.includes(needle)) &&
        (tvSource === 'all' || channel.source === tvSource) &&
        (tvCategory === 'All' || channel.category === tvCategory) &&
        (!tvFavoritesOnly || favorites.includes(channel.id))
      );
    });

    return result.sort((a, b) => {
      switch (tvSort) {
        case 'name': return a.name.localeCompare(b.name);
        case 'official': return Number(b.source === 'official') - Number(a.source === 'official') || a.name.localeCompare(b.name);
        default: return Number(b.isFeatured) - Number(a.isFeatured) || a.name.localeCompare(b.name);
      }
    });
  }, [tvChannels, tvQuery, tvSource, tvCategory, tvFavoritesOnly, favorites, tvSort]);

  useEffect(() => setRadioVisible(PAGE_SIZE), [radioQuery, selectedRegion, radioCategory, radioSort, radioFavoritesOnly]);
  useEffect(() => setTvVisible(PAGE_SIZE), [tvQuery, tvSource, tvCategory, tvSort, tvFavoritesOnly]);

  const selectStation = (station: RadioStation) => {
    setAudioError(null);
    if (nowPlaying.station?.id === station.id) {
      setIsPlaying(true);
      return;
    }
    playStation(station);
  };

  const togglePlayback = () => {
    if (!nowPlaying.station) return;
    setAudioError(null);
    setIsPlaying(!nowPlaying.isPlaying);
  };

  const clearRadioFilters = () => {
    setRadioQuery('');
    setRadioCategory('All');
    setRadioFavoritesOnly(false);
    setRegion('');
    setRadioSort('featured');
  };

  const clearTVFilters = () => {
    setTvQuery('');
    setTvSource('all');
    setTvCategory('All');
    setTVTavoritesOnly(false);
    setTvSort('featured');
  };

  const officialTVCount = tvDirectory?.officialCount ?? tvChannels.filter(channel => channel.source === 'official').length;
  const communityTVCount = tvDirectory?.communityCount ?? 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-16">
      <audio
        ref={audioRef}
        onEnded={() => setIsPlaying(false)}
        preload="none"
      />

      {/* Hero */}
      <header className="relative overflow-hidden bg-ghana-black text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-ghana-red/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-ghana-yellow/10 blur-3xl" />
        <div className="container mx-auto relative px-4 py-12 md:py-16">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ghana-yellow">
            <Signal className="h-4 w-4" /> Ghana broadcast directory
          </div>
          <h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">
            Ghana’s airwaves, <span className="text-ghana-yellow">in one place</span>
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-gray-300 md:text-base">
            Listen to publicly available radio streams and open verified TV channels from Ghanaian broadcasters.
            Every source is credited — no stream or live status is invented.
          </p>

          <div className="mt-8 inline-flex rounded-full border border-white/10 bg-white/5 p-1.5 backdrop-blur">
            <button type="button" onClick={() => setActiveTab('radio')} className={tabButton(activeTab === 'radio')}>
              <Radio className="h-4 w-4" /> Radio
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]">{radioStations.length}</span>
            </button>
            <button type="button" onClick={() => setActiveTab('tv')} className={tabButton(activeTab === 'tv')}>
              <Tv className="h-4 w-4" /> Television
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]">{tvChannels.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Honest sourcing note */}
        <div className="mb-8 grid gap-4 rounded-2xl border border-ghana-green/20 bg-ghana-green/5 p-4 md:grid-cols-[1fr_auto] md:items-center dark:border-ghana-green/30 dark:bg-ghana-green/10">
          <div className="flex gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-ghana-green dark:text-ghana-yellow" />
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">About this directory</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                Ghana’s NCA register lists 793 authorised FM stations and 170 authorised TV stations (Q2 2026).
                This player shows only stations with a public stream, an official broadcaster channel, or a
                clearly labelled community stream. A station missing here is not necessarily unlicensed.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            <a href={NCA_FM_REGISTER} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-ghana-green/30 bg-white px-3 py-2 text-xs font-semibold text-ghana-green hover:bg-ghana-green hover:text-white dark:bg-gray-900">
              NCA FM register <ExternalLink className="h-3 w-3" />
            </a>
            <a href={NCA_TV_REGISTER} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-ghana-green/30 bg-white px-3 py-2 text-xs font-semibold text-ghana-green hover:bg-ghana-green hover:text-white dark:bg-gray-900">
              NCA TV register <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {activeTab === 'radio' ? (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Radio filters */}
              <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                    <SlidersHorizontal className="h-4 w-4 text-ghana-red" /> Find a station
                  </div>
                  <button
                    type="button"
                    onClick={() => refreshStations(true)}
                    disabled={isLoadingRadio}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:border-ghana-red hover:text-ghana-red disabled:opacity-50 dark:border-gray-700 dark:text-gray-300"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingRadio ? 'animate-spin' : ''}`} /> Refresh
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="relative sm:col-span-2">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="search"
                      value={radioQuery}
                      onChange={event => setRadioQuery(event.target.value)}
                      placeholder="Search name, language, tag or region…"
                      className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-ghana-red dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <select value={selectedRegion} onChange={event => setRegion(event.target.value)} className={filterSelect} aria-label="Filter by region">
                    {regions.map(region => (
                      <option key={region.code} value={region.code}>{region.name}</option>
                    ))}
                  </select>
                  <select value={radioCategory} onChange={event => setRadioCategory(event.target.value)} className={filterSelect} aria-label="Filter by category">
                    {radioCategories.map(category => (
                      <option key={category} value={category}>{category === 'All' ? 'All categories' : category}</option>
                    ))}
                  </select>
                  <select value={radioSort} onChange={event => setRadioSort(event.target.value as RadioSort)} className={filterSelect} aria-label="Sort stations">
                    <option value="featured">Featured first</option>
                    <option value="popular">Most directory clicks</option>
                    <option value="votes">Most votes</option>
                    <option value="quality">Highest bitrate</option>
                    <option value="name">Name A–Z</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setRadioFavoritesOnly(value => !value)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      radioFavoritesOnly
                        ? 'border-ghana-red bg-red-50 text-ghana-red dark:bg-red-900/20'
                        : 'border-gray-300 text-gray-600 hover:border-ghana-red hover:text-ghana-red dark:border-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${radioFavoritesOnly ? 'fill-current' : ''}`} /> Saved only
                  </button>
                </div>
              </section>

              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/15 dark:text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="flex-1">{error}</div>
                  <button type="button" onClick={() => refreshStations(true)} className="font-bold underline">Retry</button>
                </div>
              )}

              {isLoadingRadio && radioStations.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900">
                  <Loader2 className="h-8 w-8 animate-spin text-ghana-red" />
                  <p className="mt-3 text-sm text-gray-500">Loading Ghana’s public radio directory…</p>
                </div>
              )}

              {!isLoadingRadio && (
                <section>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                      <Radio className="h-5 w-5 text-ghana-red" />
                      {selectedRegion ? `Stations in ${regions.find(region => region.code === selectedRegion)?.name}` : 'All radio stations'}
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">{filteredRadio.length}</span>
                    </h2>
                    {(radioQuery || radioCategory !== 'All' || selectedRegion || radioFavoritesOnly) && (
                      <button type="button" onClick={clearRadioFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-ghana-red">
                        <X className="h-3 w-3" /> Clear filters
                      </button>
                    )}
                  </div>

                  {filteredRadio.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
                      <Radio className="mx-auto h-8 w-8 text-gray-400" />
                      <p className="mt-3 font-semibold text-gray-800 dark:text-white">No stations match those filters</p>
                      <p className="mt-1 text-sm text-gray-500">Try a broader region or clear your search.</p>
                      <button type="button" onClick={clearRadioFilters} className="mt-4 rounded-lg bg-ghana-red px-4 py-2 text-xs font-bold text-white hover:bg-red-700">Show all stations</button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {filteredRadio.slice(0, radioVisible).map(station => {
                          const active = nowPlaying.station?.id === station.id;
                          const saved = favorites.includes(station.id);
                          return (
                            <article
                              key={station.id}
                              className={`relative overflow-hidden rounded-xl border bg-white transition-all hover:-translate-y-0.5 hover:shadow-md dark:bg-gray-900 ${
                                active ? 'border-ghana-red ring-2 ring-ghana-red/30' : 'border-gray-200 dark:border-gray-800 hover:border-ghana-red/60'
                              }`}
                            >
                              <button type="button" onClick={() => selectStation(station)} className="block w-full p-3 text-left">
                                <div className="relative mb-3">
                                  <MediaLogo src={station.logo} name={station.name} className="aspect-square w-full rounded-lg" />
                                  {active && nowPlaying.isPlaying && (
                                    <span className="absolute bottom-2 left-2 rounded-full bg-ghana-red px-2 py-1 text-[10px] font-bold text-white">PLAYING</span>
                                  )}
                                </div>
                                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">{station.name}</h3>
                                <p className="mt-0.5 truncate text-xs text-gray-500">{station.category}</p>
                                <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-gray-400">
                                  <MapPin className="h-3 w-3 shrink-0" /> {station.region !== 'Other' ? station.region : 'Ghana'}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-gray-400">
                                  {station.bitrate > 0 && <span className="rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-800">{station.bitrate} kbps</span>}
                                  <span>{station.clickCount.toLocaleString()} directory clicks</span>
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleFavorite(station.id)}
                                aria-label={saved ? `Remove ${station.name} from saved` : `Save ${station.name}`}
                                title={saved ? 'Remove from saved' : 'Save station'}
                                className={`absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 shadow-sm transition-colors dark:bg-gray-900/90 ${
                                  saved ? 'text-ghana-red' : 'text-gray-400 hover:text-ghana-red'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                              </button>
                            </article>
                          );
                        })}
                      </div>
                      {radioVisible < filteredRadio.length && (
                        <div className="mt-6 text-center">
                          <button
                            type="button"
                            onClick={() => setRadioVisible(count => count + PAGE_SIZE)}
                            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-gray-700 hover:border-ghana-red hover:text-ghana-red dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                          >
                            Show {Math.min(PAGE_SIZE, filteredRadio.length - radioVisible)} more stations
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </section>
              )}
            </div>

            {/* Radio sidebar */}
            <aside className="space-y-5">
              <NowPlaying
                station={nowPlaying.station}
                isPlaying={nowPlaying.isPlaying}
                volume={nowPlaying.volume}
                audioError={audioError}
                isFavorite={nowPlaying.station ? favorites.includes(nowPlaying.station.id) : false}
                onPlayPause={togglePlayback}
                onVolumeChange={setVolume}
                onToggleFavorite={() => nowPlaying.station && toggleFavorite(nowPlaying.station.id)}
              />

              {featuredRadio.length > 0 && (
                <SidebarList
                  title="Featured stations"
                  icon={<Heart className="h-4 w-4" />}
                  items={featuredRadio.slice(0, 6)}
                  onSelect={selectStation}
                  meta={(station) => station.category}
                />
              )}

              {trendingRadio.length > 0 && (
                <SidebarList
                  title="Most clicked"
                  icon={<TrendingUp className="h-4 w-4" />}
                  items={trendingRadio.slice(0, 5)}
                  onSelect={selectStation}
                  meta={(station) => `${station.clickCount.toLocaleString()} directory clicks`}
                  numbered
                />
              )}

              {topVotedRadio.length > 0 && (
                <SidebarList
                  title="Top voted"
                  icon={<Award className="h-4 w-4" />}
                  items={topVotedRadio.slice(0, 5)}
                  onSelect={selectStation}
                  meta={(station) => `${station.votes.toLocaleString()} Radio Browser votes`}
                  numbered
                />
              )}

              <AINewsSummary />
            </aside>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* TV filters */}
              <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                    <SlidersHorizontal className="h-4 w-4 text-ghana-red" /> Find a channel
                  </div>
                  <button
                    type="button"
                    onClick={() => refreshTV(true)}
                    disabled={isLoadingTV}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:border-ghana-red hover:text-ghana-red disabled:opacity-50 dark:border-gray-700 dark:text-gray-300"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingTV ? 'animate-spin' : ''}`} /> Refresh
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="relative sm:col-span-2">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="search"
                      value={tvQuery}
                      onChange={event => setTvQuery(event.target.value)}
                      placeholder="Search channel, city, category…"
                      className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-ghana-red dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <select value={tvSource} onChange={event => setTvSource(event.target.value as typeof tvSource)} className={filterSelect} aria-label="Filter by source">
                    <option value="all">All sources</option>
                    <option value="official">Official channels</option>
                    <option value="community">Community streams</option>
                  </select>
                  <select value={tvCategory} onChange={event => setTvCategory(event.target.value)} className={filterSelect} aria-label="Filter TV by category">
                    {tvCategories.map(category => (
                      <option key={category} value={category}>{category === 'All' ? 'All categories' : category}</option>
                    ))}
                  </select>
                  <select value={tvSort} onChange={event => setTvSort(event.target.value as TVSort)} className={filterSelect} aria-label="Sort TV channels">
                    <option value="featured">Featured first</option>
                    <option value="official">Official first</option>
                    <option value="name">Name A–Z</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setTVTavoritesOnly(value => !value)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      tvFavoritesOnly
                        ? 'border-ghana-red bg-red-50 text-ghana-red dark:bg-red-900/20'
                        : 'border-gray-300 text-gray-600 hover:border-ghana-red hover:text-ghana-red dark:border-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${tvFavoritesOnly ? 'fill-current' : ''}`} /> Saved only
                  </button>
                </div>
              </section>

              {tvError && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/15 dark:text-amber-300">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{tvError}</span>
                </div>
              )}

              {isLoadingTV && tvChannels.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900">
                  <Loader2 className="h-8 w-8 animate-spin text-ghana-red" />
                  <p className="mt-3 text-sm text-gray-500">Loading official channels and public streams…</p>
                </div>
              )}

              <TVPlayer
                channel={selectedTV}
                isFavorite={selectedTV ? favorites.includes(selectedTV.id) : false}
                onToggleFavorite={() => selectedTV && toggleFavorite(selectedTV.id)}
              />

              {!isLoadingTV && (
                <section>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
                      <Tv className="h-5 w-5 text-ghana-red" /> TV directory
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">{filteredTV.length}</span>
                    </h2>
                    {(tvQuery || tvSource !== 'all' || tvCategory !== 'All' || tvFavoritesOnly) && (
                      <button type="button" onClick={clearTVFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-ghana-red">
                        <X className="h-3 w-3" /> Clear filters
                      </button>
                    )}
                  </div>

                  {filteredTV.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
                      <Tv className="mx-auto h-8 w-8 text-gray-400" />
                      <p className="mt-3 font-semibold text-gray-800 dark:text-white">No channels match those filters</p>
                      <p className="mt-1 text-sm text-gray-500">Try another source or clear your search.</p>
                      <button type="button" onClick={clearTVFilters} className="mt-4 rounded-lg bg-ghana-red px-4 py-2 text-xs font-bold text-white hover:bg-red-700">Show all channels</button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {filteredTV.slice(0, tvVisible).map(channel => {
                          const active = selectedTV?.id === channel.id;
                          const saved = favorites.includes(channel.id);
                          return (
                            <article
                              key={channel.id}
                              className={`relative overflow-hidden rounded-xl border bg-white transition-all hover:-translate-y-0.5 hover:shadow-md dark:bg-gray-900 ${
                                active ? 'border-ghana-red ring-2 ring-ghana-red/30' : 'border-gray-200 dark:border-gray-800 hover:border-ghana-red/60'
                              }`}
                            >
                              <button type="button" onClick={() => setSelectedTV(channel)} className="block w-full p-3 text-left">
                                <div className="relative mb-3">
                                  <MediaLogo src={channel.logo} name={channel.name} className="aspect-video w-full rounded-lg" />
                                  <span className={`absolute bottom-2 left-2 rounded-full px-2 py-1 text-[10px] font-bold ${
                                    channel.source === 'official' ? 'bg-green-600 text-white' : 'bg-amber-500 text-black'
                                  }`}>
                                    {channel.source === 'official' ? 'Official' : 'Community'}
                                  </span>
                                </div>
                                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">{channel.name}</h3>
                                <p className="mt-0.5 truncate text-xs text-gray-500">{channel.category}</p>
                                <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-gray-400">
                                  <MapPin className="h-3 w-3 shrink-0" /> {channel.region}
                                </p>
                                <p className="mt-1 truncate text-[10px] text-gray-400">
                                  {channel.embedUrl ? 'Official YouTube channel' : channel.streamUrl ? 'Public HLS stream' : 'Source links only'}
                                </p>
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleFavorite(channel.id)}
                                aria-label={saved ? `Remove ${channel.name} from saved` : `Save ${channel.name}`}
                                title={saved ? 'Remove from saved' : 'Save channel'}
                                className={`absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 shadow-sm transition-colors dark:bg-gray-900/90 ${
                                  saved ? 'text-ghana-red' : 'text-gray-400 hover:text-ghana-red'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                              </button>
                            </article>
                          );
                        })}
                      </div>
                      {tvVisible < filteredTV.length && (
                        <div className="mt-6 text-center">
                          <button
                            type="button"
                            onClick={() => setTvVisible(count => count + PAGE_SIZE)}
                            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-gray-700 hover:border-ghana-red hover:text-ghana-red dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                          >
                            Show {Math.min(PAGE_SIZE, filteredTV.length - tvVisible)} more channels
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </section>
              )}
            </div>

            <aside className="space-y-5">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                  <Info className="h-4 w-4 text-ghana-red" /> How sources are labelled
                </h3>
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                  <div className="flex gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-green-600" />
                    <p><strong className="text-gray-900 dark:text-white">Official channel</strong> — a verified broadcaster YouTube channel or website link. A video appears only when that broadcaster is streaming.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                    <p><strong className="text-gray-900 dark:text-white">Community stream</strong> — a public HLS link from IPTV-org. It is not an official broadcaster feed and may stop without notice.</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <div className="rounded-lg bg-green-50 p-3 text-center dark:bg-green-900/20">
                    <p className="text-lg font-black text-green-700 dark:text-green-300">{officialTVCount}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-green-700/70 dark:text-green-300/70">Official</p>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-3 text-center dark:bg-amber-900/20">
                    <p className="text-lg font-black text-amber-700 dark:text-amber-300">{communityTVCount}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700/70 dark:text-amber-300/70">Community</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Saved channels</h3>
                <p className="mt-1 text-xs text-gray-500">Saved stations and channels are kept only in this browser.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {favorites.length === 0 ? (
                    <span className="text-xs text-gray-400">No saved channels yet.</span>
                  ) : (
                    favorites.slice(0, 12).map(id => {
                      const channel = tvChannels.find(item => item.id === id);
                      if (!channel) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setSelectedTV(channel)}
                          className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600 hover:bg-red-50 hover:text-ghana-red dark:bg-gray-800 dark:text-gray-300"
                        >
                          {channel.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <AINewsSummary />
            </aside>
          </div>
        )}

        {/* Attribution */}
        <footer className="mt-12 border-t border-gray-200 pt-6 text-center text-xs leading-relaxed text-gray-500 dark:border-gray-800">
          <p>
            Radio directory: <a href="https://www.radio-browser.info/" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-ghana-red">Radio Browser</a> (community-maintained, keyless API).
            {' '}Public TV streams: <a href="https://iptv-org.github.io/" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-ghana-red">IPTV-org</a>.
            {' '}Official channels belong to their respective broadcasters.
          </p>
          {tvDirectory && (
            <p className="mt-1">TV directory checked {new Date(tvDirectory.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.</p>
          )}
        </footer>
      </main>
    </div>
  );
};

interface SidebarListProps {
  title: string;
  icon: React.ReactNode;
  items: RadioStation[];
  onSelect: (station: RadioStation) => void;
  meta: (station: RadioStation) => string;
  numbered?: boolean;
}

const SidebarList: React.FC<SidebarListProps> = ({ title, icon, items, onSelect, meta, numbered }) => (
  <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
    <h3 className="flex items-center gap-2 border-b border-gray-100 px-5 py-4 text-sm font-bold text-gray-900 dark:border-gray-800 dark:text-white">
      <span className="text-ghana-red">{icon}</span> {title}
    </h3>
    <div className="divide-y divide-gray-100 dark:divide-gray-800">
      {items.map((station, index) => (
        <button
          key={station.id}
          type="button"
          onClick={() => onSelect(station)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {numbered ? (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[11px] font-bold text-gray-500 dark:bg-gray-800 dark:text-gray-300">{index + 1}</span>
          ) : (
            <MediaLogo src={station.logo} name={station.name} className="h-9 w-9 shrink-0 rounded-lg" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-gray-800 dark:text-gray-100">{station.name}</span>
            <span className="block truncate text-[11px] text-gray-500">{meta(station)}</span>
          </span>
        </button>
      ))}
    </div>
  </section>
);

export default LiveMedia;
