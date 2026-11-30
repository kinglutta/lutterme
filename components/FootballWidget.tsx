import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, Trophy, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { fetchGhanaMatches, fetchGhanaPremierLeague, FootballMatch, GhanaLeagueStanding } from '../services/footballService';

const FootballWidget: React.FC = () => {
  const [matches, setMatches] = useState<FootballMatch[]>([]);
  const [standings, setStandings] = useState<GhanaLeagueStanding[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showStandings, setShowStandings] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [matchesData, standingsData] = await Promise.all([
        fetchGhanaMatches(),
        fetchGhanaPremierLeague()
      ]);
      setMatches(matchesData);
      setStandings(standingsData);
    } catch (error) {
      console.error('Could not load football data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'FT':
        return <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full font-medium">FT</span>;
      case 'NS':
        return <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Upcoming</span>;
      case 'LIVE':
        return <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium animate-pulse">LIVE</span>;
      default:
        return <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{status}</span>;
    }
  };

  const teamLogo = (logo: string, name: string) =>
    logo ? (
      <img
        src={logo}
        alt={name}
        className="w-6 h-6 object-contain"
        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
      />
    ) : (
      <span className="w-6 h-6 rounded-full bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 flex items-center justify-center text-xs font-bold">
        {name.charAt(0)}
      </span>
    );

  // LIVE fixtures belong in the fixture list too; they must not disappear
  // from the widget just because the match has kicked off.
  const upcomingMatches = matches
    .filter(m => m.status === 'NS' || m.status === 'LIVE')
    .sort((a, b) => (a.status === 'LIVE' ? -1 : b.status === 'LIVE' ? 1 : 0));
  const recentMatches = matches.filter(m => m.status === 'FT').slice(0, 2);

  return (
    <div className="bg-gradient-to-br from-green-50 to-lime-50 dark:from-green-900/20 dark:to-lime-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">⚽</span>
          <h3 className="font-bold text-gray-900 dark:text-white">Black Stars</h3>
        </div>
        <button 
          onClick={loadData}
          disabled={isLoading}
          className="p-1.5 hover:bg-green-100 dark:hover:bg-green-800 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-green-600 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {upcomingMatches.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mb-2">
            <Calendar className="w-3 h-3" /> Upcoming Matches
          </div>
          {upcomingMatches.slice(0, 2).map(match => (
            <div key={match.id} className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3 mb-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">{match.league}</span>
                {getStatusBadge(match.status)}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {teamLogo(match.homeTeam.logo, match.homeTeam.name)}
                  <span className="font-medium text-gray-900 dark:text-white text-sm">{match.homeTeam.name}</span>
                </div>
                <span className="text-gray-400 text-sm">vs</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 dark:text-white text-sm">{match.awayTeam.name}</span>
                  {teamLogo(match.awayTeam.logo, match.awayTeam.name)}
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2 text-center">
                {match.date} • {match.time} UTC • {match.venue}
              </div>
            </div>
          ))}
        </div>
      )}

      {recentMatches.length > 0 && (
        <div className="mb-4">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Recent Results</div>
          {recentMatches.map(match => (
            <div key={match.id} className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-3 mb-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">{match.league}</span>
                {getStatusBadge(match.status)}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {teamLogo(match.homeTeam.logo, match.homeTeam.name)}
                  <span className="text-gray-900 dark:text-white text-sm">{match.homeTeam.name}</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {match.homeScore} - {match.awayScore}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-900 dark:text-white text-sm">{match.awayTeam.name}</span>
                  {teamLogo(match.awayTeam.logo, match.awayTeam.name)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {matches.length === 0 && !isLoading && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Fixtures are not available right now. Try refreshing shortly.
        </p>
      )}

      <div className="border-t border-green-200 dark:border-green-700 pt-3">
        <button 
          onClick={() => setShowStandings(!showStandings)}
          className="flex items-center justify-between w-full text-sm font-medium text-gray-900 dark:text-white"
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            Ghana Premier League
          </div>
          {showStandings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        
        {showStandings && standings.length > 0 && (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500 dark:text-gray-400 border-b border-green-200 dark:border-green-700">
                  <th className="text-left py-1">#</th>
                  <th className="text-left py-1">Team</th>
                  <th className="text-center py-1">P</th>
                  <th className="text-center py-1">GD</th>
                  <th className="text-center py-1">Pts</th>
                </tr>
              </thead>
              <tbody>
                {standings.slice(0, 6).map((team) => (
                  <tr key={team.team} className="border-b border-green-100 dark:border-green-800">
                    <td className="py-1.5 font-medium">{team.position}</td>
                    <td className="py-1.5 text-gray-900 dark:text-white">{team.team}</td>
                    <td className="py-1.5 text-center text-gray-500">{team.played}</td>
                    <td className="py-1.5 text-center text-gray-500">{team.gd > 0 ? '+' : ''}{team.gd}</td>
                    <td className="py-1.5 text-center font-bold text-gray-900 dark:text-white">{team.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-3 border-t border-green-200 dark:border-green-700 pt-2 text-[10px] text-gray-400">
        Fixtures and table by{' '}
        <a href="https://www.espn.com/soccer/" target="_blank" rel="noopener noreferrer" className="hover:text-green-600">
          ESPN
        </a>
      </div>
    </div>
  );
};

export default FootballWidget;
