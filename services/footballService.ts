// Free football data from ESPN's public site APIs. No API key is required.
// Covers the Black Stars and the Ghana Premier League.

const SOCCER_URL = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
const STANDINGS_URL = 'https://site.web.api.espn.com/apis/v2/sports/soccer/gha.1/standings';
const GHANA_TEAM_ID = '4469';

interface EspnTeam {
  id: string;
  displayName: string;
  shortDisplayName?: string;
  logo?: string;
  location?: string;
}

interface EspnCompetitor {
  homeAway: 'home' | 'away';
  score?: string;
  team: EspnTeam;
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
  name: string;
  competitions?: EspnCompetition[];
  status?: { type?: { state?: string; shortDetail?: string; description?: string } };
  season?: { displayName?: string };
}

interface EspnEventResponse {
  events?: EspnEvent[];
  leagues?: Array<{ name?: string; logos?: Array<{ href?: string }> }>;
}

interface EspnStandingsEntry {
  team: EspnTeam;
  stats: Array<{ name: string; displayValue: string }>;
}

interface EspnStandingsResponse {
  children?: Array<{ standings?: { entries?: EspnStandingsEntry[] } }>;
}

export interface FootballTeam {
  id: number;
  name: string;
  logo: string;
  country: string;
}

export interface FootballMatch {
  id: number;
  league: string;
  leagueLogo: string;
  homeTeam: FootballTeam;
  awayTeam: FootballTeam;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  date: string;
  time: string;
  venue: string;
}

export interface GhanaLeagueStanding {
  position: number;
  team: string;
  played: number;
  won: number;
  draw: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
}

// ESPN scoreboards expect YYYYMMDD in the app's home timezone, not an ISO
// date in the visitor's timezone.
const accraDate = (): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Accra',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const todayString = (): string => accraDate().replace(/-/g, '');

const getJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Football request failed (${response.status})`);
  return response.json();
};

const toMatch = (
  event: EspnEvent,
  fallbackLeague = 'Football',
  leagueLogo = ''
): FootballMatch | null => {
  const parsedDate = new Date(event.date);
  const matchId = Number(event.id);
  if (!Number.isFinite(matchId) || matchId === 0 || Number.isNaN(parsedDate.getTime())) return null;

  const competition = event.competitions?.[0];
  const competitors = competition?.competitors || [];
  const home = competitors.find(c => c.homeAway === 'home');
  const away = competitors.find(c => c.homeAway === 'away');
  const state = event.status?.type?.state;
  const played = state === 'in' || state === 'post';
  const date = parsedDate;
  const score = (competitor?: EspnCompetitor): number | null => {
    if (!played || competitor?.score == null) return null;
    const parsed = Number(competitor.score);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const toTeam = (competitor?: EspnCompetitor): FootballTeam => ({
    id: Number(competitor?.team.id) || 0,
    name: competitor?.team.displayName || 'TBD',
    logo: competitor?.team.logo || '',
    country: competitor?.team.location || '',
  });

  return {
    id: matchId,
    league: competition?.altGameNote || competition?.notes?.[0]?.headline || fallbackLeague,
    leagueLogo,
    homeTeam: toTeam(home),
    awayTeam: toTeam(away),
    homeScore: score(home),
    awayScore: score(away),
    status: state === 'in' ? 'LIVE' : state === 'post' ? 'FT' : 'NS',
    date: date.toISOString().slice(0, 10),
    time: date.toISOString().slice(11, 16),
    venue: competition?.venue?.fullName || 'Venue TBD',
  };
};

const isGhanaMatch = (event: EspnEvent): boolean => {
  const names = (event.competitions?.[0]?.competitors || [])
    .map(competitor => competitor.team.displayName.toLowerCase())
    .join(' ');
  return /ghana|kotoko|hearts of oak/i.test(names);
};

export const fetchGhanaMatches = async (): Promise<FootballMatch[]> => {
  try {
    const [schedule, league] = await Promise.all([
      getJson<EspnEventResponse>(`${SOCCER_URL}/fifa.world/teams/${GHANA_TEAM_ID}/schedule`),
      getJson<EspnEventResponse>(`${SOCCER_URL}/gha.1/scoreboard?dates=${todayString()}&limit=50`),
    ]);

    const leagueLogo = league.leagues?.[0]?.logos?.[0]?.href || '';
    const national = (schedule.events || [])
      .map(event => toMatch(event, 'Ghana National Team'))
      .filter((match): match is FootballMatch => match !== null);
    const club = (league.events || [])
      .filter(isGhanaMatch)
      .map(event => toMatch(event, 'Ghana Premier League', leagueLogo))
      .filter((match): match is FootballMatch => match !== null);

    return [...national, ...club].sort((a, b) => a.date.localeCompare(b.date));
  } catch (error) {
    console.error('Error fetching Ghana matches:', error);
    return [];
  }
};

const statValue = (entry: EspnStandingsEntry, name: string): number => {
  const value = entry.stats.find(stat => stat.name === name)?.displayValue;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const fetchGhanaPremierLeague = async (): Promise<GhanaLeagueStanding[]> => {
  const year = Number(accraDate().slice(0, 4));

  try {
    for (const season of [year, year - 1]) {
      const data = await getJson<EspnStandingsResponse>(`${STANDINGS_URL}?season=${season}`);
      const entries = data.children?.[0]?.standings?.entries || [];
      if (entries.length === 0) continue;

      return entries.map((entry, index) => ({
        position: statValue(entry, 'rank') || index + 1,
        team: entry.team.displayName,
        played: statValue(entry, 'gamesPlayed'),
        won: statValue(entry, 'wins'),
        draw: statValue(entry, 'ties'),
        lost: statValue(entry, 'losses'),
        gf: statValue(entry, 'pointsFor'),
        ga: statValue(entry, 'pointsAgainst'),
        gd: statValue(entry, 'pointDifferential'),
        points: statValue(entry, 'points'),
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching Ghana Premier League standings:', error);
    return [];
  }
};
