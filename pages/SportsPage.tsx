import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Calendar, Play, RefreshCw, Clock, MapPin, Radio, Video } from 'lucide-react';
import { fetchLiveMatches, fetchUpcomingMatches, fetchFinishedMatches, fetchGhanaMatches, SRCMatch } from '../services/sportsService';
import SourceLink from '../components/SourceLink';
import { SEOHead, defaultMeta } from '../services/seo';

type MatchFilter = 'all' | 'live' | 'upcoming' | 'finished' | 'ghana';

const SportsPage: React.FC = () => {
  const [matches, setMatches] = useState<SRCMatch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<MatchFilter>('all');
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);

  // Derive the selection from the fresh match list so polling never leaves a
  // stale snapshot in the details panel.
  const selectedMatch = matches.find(match => match.id === selectedMatchId) ?? null;

  const loadMatches = useCallback(async () => {
    setIsLoading(true);
    try {
      let data: SRCMatch[] = [];

      switch (filter) {
        case 'live':
          data = await fetchLiveMatches();
          break;
        case 'upcoming':
          data = await fetchUpcomingMatches();
          break;
        case 'finished':
          data = await fetchFinishedMatches();
          break;
        case 'ghana':
          data = await fetchGhanaMatches();
          break;
        default: {
          const [live, upcoming, finished] = await Promise.all([
            fetchLiveMatches(),
            fetchUpcomingMatches(),
            fetchFinishedMatches()
          ]);
          data = [...live, ...upcoming, ...finished];
        }
      }

      // A match can move between scoreboards during the sequential requests.
      setMatches(data.filter((match, index) => data.findIndex(item => item.id === match.id) === index));
    } catch (error) {
      console.error('Could not load matches:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadMatches();

    const interval = setInterval(loadMatches, 60000 * 2);
    return () => clearInterval(interval);
  }, [loadMatches]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'inprogress':
        return <span className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold animate-pulse"><Play className="w-3 h-3" /> LIVE</span>;
      case 'finished':
        return <span className="px-2 py-1 bg-gray-200 text-gray-700 rounded-full text-xs font-medium">FT</span>;
      case 'scheduled':
        return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium"><Clock className="w-3 h-3 inline" /> Upcoming</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">{status}</span>;
    }
  };

  const getTeamLogo = (logo: string, name: string) => {
    if (logo) {
      return <img src={logo} alt={name} className="w-12 h-12 object-contain" onError={(e) => {(e.target as HTMLImageElement).style.display = 'none'}} />;
    }
    return (
      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-xl font-bold text-gray-600 dark:text-gray-300">
        {name.charAt(0)}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-12">
      <SEOHead
        title="Ghana Sports | Live scores, fixtures and tables | LUTTERME"
        description="Follow Ghana and world sport on LUTTERME: live scores, fixtures, results and tables, with credited sources."
        path="/sports"
        image={defaultMeta.image}
        type="website"
      />
      <div className="bg-gradient-to-r from-green-800 to-green-600 text-white py-12 px-4">
        <div className="container mx-auto">
          <h1 className="text-4xl md:text-5xl font-black mb-2 flex items-center gap-3">
            <Trophy className="w-10 h-10 text-yellow-400" />
            LUTTERME <span className="text-yellow-400">SPORTS</span>
          </h1>
          <p className="text-green-100 text-lg">
            Live matches, scores, and streaming from around the world
          </p>
          <p className="mt-3 text-green-100 text-sm">Live scores powered by ESPN.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 flex gap-2 flex-wrap">
            {[
              { key: 'all', label: 'All Matches', icon: Trophy },
              { key: 'live', label: 'Live Now', icon: Radio },
              { key: 'upcoming', label: 'Upcoming', icon: Calendar },
              { key: 'finished', label: 'Finished', icon: Video },
              { key: 'ghana', label: '🇬🇭 Ghana Teams', icon: Trophy },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFilter(key as MatchFilter)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === key
                    ? 'bg-green-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={loadMatches}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-10 h-10 animate-spin text-green-600" />
          </div>
        ) : matches.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {matches.map(match => (
                <div
                  key={match.id}
                  onClick={() => setSelectedMatchId(match.id)}
                  className={`bg-white dark:bg-gray-900 rounded-xl p-4 border transition-all cursor-pointer ${
                    selectedMatch?.id === match.id
                      ? 'border-green-500 ring-2 ring-green-500/30'
                      : 'border-gray-200 dark:border-gray-800 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">{match.league}</span>
                    {getStatusBadge(match.status)}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex-1 flex items-center gap-3">
                      {getTeamLogo(match.home_logo, match.home_team)}
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white">{match.home_team}</div>
                        {match.home_score !== null && (
                          <div className="text-2xl font-black text-gray-900 dark:text-white">{match.home_score}</div>
                        )}
                      </div>
                    </div>
                    
                    <div className="px-4 text-center">
                      <div className="text-sm text-gray-400">vs</div>
                    </div>
                    
                    <div className="flex-1 flex items-center gap-3 justify-end">
                      <div className="text-right">
                        <div className="font-bold text-gray-900 dark:text-white">{match.away_team}</div>
                        {match.away_score !== null && (
                          <div className="text-2xl font-black text-gray-900 dark:text-white">{match.away_score}</div>
                        )}
                      </div>
                      {getTeamLogo(match.away_logo, match.away_team)}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" /> {match.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {match.time} UTC
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {match.venue}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Match Details</h3>
                {selectedMatch ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-sm text-gray-500 mb-2">{selectedMatch.league}</div>
                      <div className="text-3xl font-black">
                        {selectedMatch.home_score ?? '-'} : {selectedMatch.away_score ?? '-'}
                      </div>
                      <div className="mt-2">{getStatusBadge(selectedMatch.status)}</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500 mb-1">Date</div>
                        <div className="font-medium">{selectedMatch.date}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 mb-1">Time (UTC)</div>
                        <div className="font-medium">{selectedMatch.time}</div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-gray-500 mb-1">Venue</div>
                        <div className="font-medium">{selectedMatch.venue}</div>
                      </div>
                    </div>
                    
                    {selectedMatch.stream_url && (
                      <SourceLink
                        url={selectedMatch.stream_url}
                        label="Copy ESPN match link"
                        className="flex items-center justify-center gap-2 w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors"
                      />
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Select a match to see details</p>
                )}
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3">⚽ Ghana Matches</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Filter to see matches featuring Ghana national team, Hearts of Oak, Asante Kotoko, and other Ghanaian clubs.
                </p>
                <button
                  onClick={() => setFilter('ghana')}
                  className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  View Ghana Matches
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">No matches found</h3>
            <p className="text-gray-500">Check back later for live matches</p>
          </div>
        )}

        <div className="mt-10 text-center text-xs text-gray-400">
          <Link to="/sources" className="inline-flex items-center gap-1 hover:text-green-600">
            Match data from ESPN
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SportsPage;
