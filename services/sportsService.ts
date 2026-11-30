// Match data from ESPN's public scoreboard APIs. No API key is required.
// https://www.espn.com/soccer/

const SOCCER_URL = 'https://site.api.espn.com/apis/site/v2/sports/soccer';

export interface SRCMatch {
  id: number;
  league: string;
  league_logo: string;
  home_team: string;
  home_logo: string;
  away_team: string;
  away_logo: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
  time: string;
  date: string;
  venue: string;
  stream_url?: string;
}

export interface SRCLeague {
  id: number;
  name: string;
  logo: string;
  country: string;
}

interface EspnCompetitor {
  homeAway: 'home' | 'away';
  score?: string;
  team: { displayName: string; logo?: string };
}

interface EspnCompetition {
  competitors: EspnCompetitor[];
  venue?: { fullName?: string };
  altGameNote?: string;
  notes?: Array<{ headline?: string }>;
}

interface EspnEvent {
  id: string;
  date: string;
  competitions?: EspnCompetition[];
  status?: { type?: { state?: string; shortDetail?: string } };
  links?: Array<{ rel: string[]; href: string }>;
}

interface EspnEventResponse {
  events?: EspnEvent[];
  leagues?: Array<{ name?: string; logos?: Array<{ href?: string }> }>;
}

const dateString = (offsetDays = 0): string => {
  // Use UTC methods throughout: local setDate + toISOString can request the
  // previous day for browsers ahead of UTC.
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  // ESPN scoreboards expect YYYYMMDD, not an ISO date with hyphens.
  return date.toISOString().slice(0, 10).replace(/-/g, '');
};

const getScoreboard = async (
  date: string,
  league = 'all',
  limit = 50
): Promise<EspnEventResponse> => {
  const url = `${SOCCER_URL}/${league}/scoreboard?dates=${date}&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Scoreboard request failed (${response.status})`);
  return response.json();
};

const getSchedule = async (league: string, teamId: string): Promise<EspnEventResponse> => {
  const response = await fetch(`${SOCCER_URL}/${league}/teams/${teamId}/schedule`);
  if (!response.ok) throw new Error(`Schedule request failed (${response.status})`);
  return response.json();
};

const toMatch = (
  event: EspnEvent,
  fallbackLeague = 'Football',
  leagueLogo = ''
): SRCMatch | null => {
  const matchId = Number(event.id);
  const parsedDate = new Date(event.date);
  // Skip malformed events: an invalid date would throw in toISOString(), and a
  // missing ID would give several events the same React key in the UI.
  if (!Number.isFinite(matchId) || matchId === 0 || Number.isNaN(parsedDate.getTime())) return null;

  const competition = event.competitions?.[0];
  const competitors = competition?.competitors || [];
  const home = competitors.find(c => c.homeAway === 'home');
  const away = competitors.find(c => c.homeAway === 'away');
  const state = event.status?.type?.state || 'pre';
  const status = state === 'in' ? 'inprogress' : state === 'post' ? 'finished' : 'scheduled';
  const played = state === 'in' || state === 'post';
  const date = parsedDate;
  const score = (competitor?: EspnCompetitor): number | null => {
    if (!played || competitor?.score == null) return null;
    const parsed = Number(competitor.score);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const liveLink = event.links?.find(link => link.rel.includes('live'));

  return {
    id: matchId,
    league: competition?.altGameNote || competition?.notes?.[0]?.headline || fallbackLeague,
    league_logo: leagueLogo,
    home_team: home?.team.displayName || 'TBD',
    home_logo: home?.team.logo || '',
    away_team: away?.team.displayName || 'TBD',
    away_logo: away?.team.logo || '',
    home_score: score(home),
    away_score: score(away),
    status,
    time:
      status === 'finished'
        ? 'FT'
        : status === 'inprogress'
          ? event.status?.type?.shortDetail || 'LIVE'
          : date.toISOString().slice(11, 16),
    date: date.toISOString().slice(0, 10),
    venue: competition?.venue?.fullName || 'Venue TBD',
    stream_url: liveLink?.href,
  };
};

const eventsByState = (
  responses: EspnEventResponse[],
  states: string[],
  fallbackLeague = 'Football'
): SRCMatch[] => {
  const matches: SRCMatch[] = [];
  responses.forEach(response => {
    const leagueName = response.leagues?.[0]?.name || fallbackLeague;
    const leagueLogo = response.leagues?.[0]?.logos?.[0]?.href || '';
    (response.events || [])
      .filter(event => states.includes(event.status?.type?.state || 'pre'))
      .forEach(event => {
        const match = toMatch(event, leagueName, leagueLogo);
        if (match) matches.push(match);
      });
  });
  return matches;
};

export const fetchLiveMatches = async (): Promise<SRCMatch[]> => {
  try {
    const today = await getScoreboard(dateString());
    return eventsByState([today], ['in']).slice(0, 15);
  } catch (error) {
    console.error('Error fetching live matches:', error);
    return [];
  }
};

export const fetchUpcomingMatches = async (days: number = 7): Promise<SRCMatch[]> => {
  try {
    // A seven-day horizon keeps the payload small while honouring the argument.
    const dates = Array.from({ length: Math.min(Math.max(days, 1), 7) }, (_, index) =>
      dateString(index)
    );
    const responses = await Promise.all(dates.map(date => getScoreboard(date)));
    return eventsByState(responses, ['pre'])
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .slice(0, 20);
  } catch (error) {
    console.error('Error fetching upcoming matches:', error);
    return [];
  }
};

export const fetchFinishedMatches = async (days: number = 3): Promise<SRCMatch[]> => {
  try {
    const dates = Array.from({ length: Math.min(Math.max(days, 1), 3) }, (_, index) =>
      dateString(-index)
    );
    const responses = await Promise.all(dates.map(date => getScoreboard(date)));
    return eventsByState(responses, ['post'])
      .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
      .slice(0, 15);
  } catch (error) {
    console.error('Error fetching finished matches:', error);
    return [];
  }
};

export const fetchMatchDetail = async (matchId: number): Promise<SRCMatch | null> => {
  try {
    const responses = await Promise.all([
      getScoreboard(dateString()),
      getScoreboard(dateString(1)),
    ]);
    for (const response of responses) {
      const event = (response.events || []).find(item => Number(item.id) === matchId);
      if (event) {
        const leagueName = response.leagues?.[0]?.name || 'Football';
        const leagueLogo = response.leagues?.[0]?.logos?.[0]?.href || '';
        return toMatch(event, leagueName, leagueLogo);
      }
    }
    return null;
  } catch (error) {
    console.error('Error fetching match detail:', error);
    return null;
  }
};

export const fetchGhanaMatches = async (): Promise<SRCMatch[]> => {
  try {
    const [schedule, league] = await Promise.all([
      getSchedule('fifa.world', '4469'),
      getScoreboard(dateString(), 'gha.1'),
    ]);

    const national = eventsByState([schedule], ['pre', 'in', 'post'], 'Ghana National Team');
    const leagueName = league.leagues?.[0]?.name || 'Ghana Premier League';
    const leagueLogo = league.leagues?.[0]?.logos?.[0]?.href || '';
    const club = (league.events || [])
      .filter(event => {
        const names = (event.competitions?.[0]?.competitors || [])
          .map(competitor => competitor.team.displayName.toLowerCase())
          .join(' ');
        return /ghana|kotoko|hearts of oak/i.test(names);
      })
      .map(event => toMatch(event, leagueName, leagueLogo))
      .filter((match): match is SRCMatch => match !== null);

    return [...national, ...club].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  } catch (error) {
    console.error('Error fetching Ghana matches:', error);
    return [];
  }
};

export const formatMatchTime = (match: SRCMatch): string => {
  if (match.status === 'finished') return 'FT';
  if (match.status === 'inprogress') return match.time;
  return `${match.date} ${match.time}`;
};
