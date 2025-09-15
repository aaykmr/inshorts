export interface Team {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  color: string;
}

export interface Match {
  id: string;
  matchNumber: string;
  homeTeam: Team;
  awayTeam: Team;
  venue: string;
  date: string;
  time: string;
  status: 'upcoming' | 'live' | 'completed';
  result?: string;
  homeScore?: string;
  awayScore?: string;
  homeOvers?: string;
  awayOvers?: string;
  tossWinner?: string;
  tossDecision?: string;
  manOfTheMatch?: string;
  series?: string;
}

export interface PointsTableEntry {
  team: Team;
  matchesPlayed: number;
  wins: number;
  losses: number;
  noResult: number;
  points: number;
  netRunRate: number;
  position: number;
}

export interface IPLData {
  liveMatch?: Match;
  upcomingMatches: Match[];
  completedMatches: Match[];
  pointsTable: PointsTableEntry[];
  schedule: Match[];
  lastUpdated: string;
}

export interface ScrapingResult {
  success: boolean;
  data?: IPLData;
  error?: string;
  lastUpdated: string;
}
