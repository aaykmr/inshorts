import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { IPLData, ScrapingResult, Match, Team, PointsTableEntry } from '@/types';

let cachedData: IPLData | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000;

const dummyData: IPLData = {
  liveMatch: {
    id: '1',
    matchNumber: 'Match 1',
    homeTeam: {
      id: 'csk',
      name: 'Chennai Super Kings',
      shortName: 'CSK',
      logo: '/logos/csk.png',
      color: '#FDB913'
    },
    awayTeam: {
      id: 'mi',
      name: 'Mumbai Indians',
      shortName: 'MI',
      logo: '/logos/mi.png',
      color: '#004BA0'
    },
    venue: 'MA Chidambaram Stadium, Chennai',
    date: '2024-03-22',
    time: '19:30',
    status: 'live',
    homeScore: '185/4',
    awayScore: '172/8',
    homeOvers: '20.0',
    awayOvers: '20.0',
    tossWinner: 'Chennai Super Kings',
    tossDecision: 'bat',
    series: 'IPL 2024'
  },
  upcomingMatches: [
    {
      id: '2',
      matchNumber: 'Match 2',
      homeTeam: {
        id: 'rcb',
        name: 'Royal Challengers Bangalore',
        shortName: 'RCB',
        logo: '/logos/rcb.png',
        color: '#D5152B'
      },
      awayTeam: {
        id: 'kkr',
        name: 'Kolkata Knight Riders',
        shortName: 'KKR',
        logo: '/logos/kkr.png',
        color: '#3A225D'
      },
      venue: 'M. Chinnaswamy Stadium, Bangalore',
      date: '2024-03-23',
      time: '19:30',
      status: 'upcoming',
      series: 'IPL 2024'
    },
    {
      id: '3',
      matchNumber: 'Match 3',
      homeTeam: {
        id: 'srh',
        name: 'Sunrisers Hyderabad',
        shortName: 'SRH',
        logo: '/logos/srh.png',
        color: '#FF822A'
      },
      awayTeam: {
        id: 'dc',
        name: 'Delhi Capitals',
        shortName: 'DC',
        logo: '/logos/dc.png',
        color: '#004C93'
      },
      venue: 'Rajiv Gandhi International Stadium, Hyderabad',
      date: '2024-03-24',
      time: '19:30',
      status: 'upcoming',
      series: 'IPL 2024'
    }
  ],
  completedMatches: [],
  pointsTable: [
    {
      team: {
        id: 'csk',
        name: 'Chennai Super Kings',
        shortName: 'CSK',
        logo: '/logos/csk.png',
        color: '#FDB913'
      },
      matchesPlayed: 1,
      wins: 1,
      losses: 0,
      noResult: 0,
      points: 2,
      netRunRate: 0.65,
      position: 1
    },
    {
      team: {
        id: 'mi',
        name: 'Mumbai Indians',
        shortName: 'MI',
        logo: '/logos/mi.png',
        color: '#004BA0'
      },
      matchesPlayed: 1,
      wins: 0,
      losses: 1,
      noResult: 0,
      points: 0,
      netRunRate: -0.65,
      position: 2
    }
  ],
  schedule: [],
  lastUpdated: new Date().toISOString()
};

const teamMapping: Record<string, Team> = {
  'CSK': { id: 'csk', name: 'Chennai Super Kings', shortName: 'CSK', logo: '/logos/csk.png', color: '#FDB913' },
  'CHENNAI SUPER KINGS': { id: 'csk', name: 'Chennai Super Kings', shortName: 'CSK', logo: '/logos/csk.png', color: '#FDB913' },
  'CHENNAI': { id: 'csk', name: 'Chennai Super Kings', shortName: 'CSK', logo: '/logos/csk.png', color: '#FDB913' },
  'DC': { id: 'dc', name: 'Delhi Capitals', shortName: 'DC', logo: '/logos/dc.png', color: '#004C93' },
  'DELHI CAPITALS': { id: 'dc', name: 'Delhi Capitals', shortName: 'DC', logo: '/logos/dc.png', color: '#004C93' },
  'DELHI': { id: 'dc', name: 'Delhi Capitals', shortName: 'DC', logo: '/logos/dc.png', color: '#004C93' },
  'GT': { id: 'gt', name: 'Gujarat Titans', shortName: 'GT', logo: '/logos/gt.png', color: '#0F4C75' },
  'GUJARAT TITANS': { id: 'gt', name: 'Gujarat Titans', shortName: 'GT', logo: '/logos/gt.png', color: '#0F4C75' },
  'GUJARAT': { id: 'gt', name: 'Gujarat Titans', shortName: 'GT', logo: '/logos/gt.png', color: '#0F4C75' },
  'KKR': { id: 'kkr', name: 'Kolkata Knight Riders', shortName: 'KKR', logo: '/logos/kkr.png', color: '#3A225D' },
  'KOLKATA KNIGHT RIDERS': { id: 'kkr', name: 'Kolkata Knight Riders', shortName: 'KKR', logo: '/logos/kkr.png', color: '#3A225D' },
  'KOLKATA': { id: 'kkr', name: 'Kolkata Knight Riders', shortName: 'KKR', logo: '/logos/kkr.png', color: '#3A225D' },
  'LSG': { id: 'lsg', name: 'Lucknow Super Giants', shortName: 'LSG', logo: '/logos/lsg.png', color: '#00B4D8' },
  'LUCKNOW SUPER GIANTS': { id: 'lsg', name: 'Lucknow Super Giants', shortName: 'LSG', logo: '/logos/lsg.png', color: '#00B4D8' },
  'LUCKNOW': { id: 'lsg', name: 'Lucknow Super Giants', shortName: 'LSG', logo: '/logos/lsg.png', color: '#00B4D8' },
  'MI': { id: 'mi', name: 'Mumbai Indians', shortName: 'MI', logo: '/logos/mi.png', color: '#004BA0' },
  'MUMBAI INDIANS': { id: 'mi', name: 'Mumbai Indians', shortName: 'MI', logo: '/logos/mi.png', color: '#004BA0' },
  'MUMBAI': { id: 'mi', name: 'Mumbai Indians', shortName: 'MI', logo: '/logos/mi.png', color: '#004BA0' },
  'PBKS': { id: 'pbks', name: 'Punjab Kings', shortName: 'PBKS', logo: '/logos/pbks.png', color: '#D1D5DB' },
  'PUNJAB KINGS': { id: 'pbks', name: 'Punjab Kings', shortName: 'PBKS', logo: '/logos/pbks.png', color: '#D1D5DB' },
  'PUNJAB': { id: 'pbks', name: 'Punjab Kings', shortName: 'PBKS', logo: '/logos/pbks.png', color: '#D1D5DB' },
  'RR': { id: 'rr', name: 'Rajasthan Royals', shortName: 'RR', logo: '/logos/rr.png', color: '#FFB800' },
  'RAJASTHAN ROYALS': { id: 'rr', name: 'Rajasthan Royals', shortName: 'RR', logo: '/logos/rr.png', color: '#FFB800' },
  'RAJASTHAN': { id: 'rr', name: 'Rajasthan Royals', shortName: 'RR', logo: '/logos/rr.png', color: '#FFB800' },
  'RCB': { id: 'rcb', name: 'Royal Challengers Bangalore', shortName: 'RCB', logo: '/logos/rcb.png', color: '#D5152B' },
  'ROYAL CHALLENGERS BANGALORE': { id: 'rcb', name: 'Royal Challengers Bangalore', shortName: 'RCB', logo: '/logos/rcb.png', color: '#D5152B' },
  'ROYAL CHALLENGERS BENGALURU': { id: 'rcb', name: 'Royal Challengers Bangalore', shortName: 'RCB', logo: '/logos/rcb.png', color: '#D5152B' },
  'BANGALORE': { id: 'rcb', name: 'Royal Challengers Bangalore', shortName: 'RCB', logo: '/logos/rcb.png', color: '#D5152B' },
  'BENGALURU': { id: 'rcb', name: 'Royal Challengers Bangalore', shortName: 'RCB', logo: '/logos/rcb.png', color: '#D5152B' },
  'SRH': { id: 'srh', name: 'Sunrisers Hyderabad', shortName: 'SRH', logo: '/logos/srh.png', color: '#FF822A' },
  'SUNRISERS HYDERABAD': { id: 'srh', name: 'Sunrisers Hyderabad', shortName: 'SRH', logo: '/logos/srh.png', color: '#FF822A' },
  'HYDERABAD': { id: 'srh', name: 'Sunrisers Hyderabad', shortName: 'SRH', logo: '/logos/srh.png', color: '#FF822A' }
};

function isDataEmpty(data: IPLData): boolean {
  const hasLiveMatch = data.liveMatch !== undefined;
  const hasUpcomingMatches = data.upcomingMatches && data.upcomingMatches.length > 0;
  const hasPointsTable = data.pointsTable && data.pointsTable.length > 0;
  const hasSchedule = data.schedule && data.schedule.length > 0;
  
  return !hasLiveMatch && !hasUpcomingMatches && !hasPointsTable && !hasSchedule;
}

async function scrapeIPLData(): Promise<IPLData> {
  try {
    console.log('Starting IPL data scraping...');
    
    const scrapedData = await scrapeFromIPLWebsite();
    
    if (scrapedData && !isDataEmpty(scrapedData)) {
      console.log('Successfully scraped IPL data from iplt20.com');
      return scrapedData;
    }

    console.log('Scraping from iplt20.com failed or returned empty data, using dummy data');
    return dummyData;
    
  } catch (error) {
    console.error('Error scraping IPL data:', error);
    console.log('Falling back to dummy data');
    return dummyData;
  }
}

async function scrapeFromIPLWebsite(): Promise<IPLData | null> {
  try {
    console.log('Attempting to scrape from iplt20.com...');
    
    const response = await axios.get('https://www.iplt20.com', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);
    
    const liveMatch = await extractLiveMatch($);
    const upcomingMatches = await extractUpcomingMatches($);
    const pointsTable = await extractPointsTable($);
    const schedule = await extractSchedule($);

    const result = {
      liveMatch,
      upcomingMatches,
      completedMatches: [],
      pointsTable,
      schedule,
      lastUpdated: new Date().toISOString()
    };

    console.log(`Scraped data summary: Live match: ${liveMatch ? 'Yes' : 'No'}, Upcoming: ${upcomingMatches.length}, Points table: ${pointsTable.length}, Schedule: ${schedule.length}`);
    
    return result;
    
  } catch (error) {
    console.error('Error scraping from iplt20.com:', error);
    return null;
  }
}


async function extractLiveMatch($: cheerio.Root): Promise<Match | undefined> {
  try {
    let liveMatchElement = $('.live-match, .current-match, .match-card.live, [data-match-status="live"]').first();
    
    if (liveMatchElement.length === 0) {
      const allMatches = $('.match-card, .fixture-card, .match-item');
      let liveMatch = null;
      
      allMatches.each((index, element) => {
        const $match = $(element);
        const statusText = $match.find('.status, .match-status, .live-indicator').text().toLowerCase();
        if (statusText.includes('live') || statusText.includes('in progress')) {
          liveMatch = $match;
          return false;
        }
      });
      
      if (!liveMatch) {
        console.log('No live match found on iplt20.com');
        return undefined;
      }
      liveMatchElement = liveMatch;
    }

    const homeTeamName = liveMatchElement.find('.team1, .home-team, .team-name:first').text().trim();
    const awayTeamName = liveMatchElement.find('.team2, .away-team, .team-name:last').text().trim();
    const homeScore = liveMatchElement.find('.team1-score, .home-score, .score:first').text().trim();
    const awayScore = liveMatchElement.find('.team2-score, .away-score, .score:last').text().trim();
    const venue = liveMatchElement.find('.venue, .match-venue, .location').text().trim();
    const time = liveMatchElement.find('.time, .match-time, .start-time').text().trim();
    const homeTeam = getTeamByName(homeTeamName);
    const awayTeam = getTeamByName(awayTeamName);
    
    if (!homeTeam || !awayTeam) {
      return undefined;
    }

    return {
      id: `live-${Date.now()}`,
      matchNumber: 'Live Match',
      homeTeam,
      awayTeam,
      venue: venue || 'TBD',
      date: new Date().toISOString().split('T')[0],
      time: time || 'Live',
      status: 'live',
      homeScore: homeScore || '0/0',
      awayScore: awayScore || '0/0',
      homeOvers: '0.0',
      awayOvers: '0.0',
      series: 'IPL 2025'
    };
  } catch (error) {
    console.error('Error extracting live match:', error);
    return undefined;
  }
}

async function extractUpcomingMatches($: cheerio.Root): Promise<Match[]> {
  try {
    const matches: Match[] = [];
    
    const matchElements = $('.upcoming-match, .fixture, .match-card, .match-item, .fixture-card').slice(0, 5);
    
    matchElements.each((index, element) => {
      try {
        const $match = $(element);
        const statusText = $match.find('.status, .match-status, .live-indicator').text().toLowerCase();
        if (statusText.includes('live') || statusText.includes('in progress')) {
          return;
        }
        
        const homeTeamName = $match.find('.team1, .home-team, .team-name:first, .team:first').text().trim();
        const awayTeamName = $match.find('.team2, .away-team, .team-name:last, .team:last').text().trim();
        const venue = $match.find('.venue, .match-venue, .location, .stadium').text().trim();
        const time = $match.find('.time, .match-time, .start-time, .schedule-time').text().trim();
        const date = $match.find('.date, .match-date, .schedule-date').text().trim();
        const homeTeam = getTeamByName(homeTeamName);
        const awayTeam = getTeamByName(awayTeamName);
        
        if (homeTeam && awayTeam) {
          matches.push({
            id: `upcoming-${index}`,
            matchNumber: `Match ${index + 1}`,
            homeTeam,
            awayTeam,
            venue: venue || 'TBD',
            date: date || new Date().toISOString().split('T')[0],
            time: time || 'TBD',
            status: 'upcoming',
            series: 'IPL 2025'
          });
        }
      } catch (error) {
        console.error('Error extracting upcoming match:', error);
      }
    });
    
    console.log(`Found ${matches.length} upcoming matches on iplt20.com`);
    return matches;
  } catch (error) {
    console.error('Error extracting upcoming matches:', error);
    return [];
  }
}

async function extractPointsTable($: cheerio.Root): Promise<PointsTableEntry[]> {
  try {
    const pointsTable: PointsTableEntry[] = [];
    
    const tableRows = $('.points-table tr, .standings-table tr, .table tr, .leaderboard tr, .rankings tr').slice(1);
    
    tableRows.each((index, element) => {
      try {
        const $row = $(element);
        const cells = $row.find('td, th');
        
        if (cells.length >= 6) {
          let teamName = '';
          let matchesPlayed = 0, wins = 0, losses = 0, noResult = 0, points = 0, netRunRate = 0;
          
          for (let i = 0; i < cells.length; i++) {
            const cellText = cells.eq(i).text().trim();
            if (getTeamByName(cellText)) {
              teamName = cellText;
              break;
            }
          }
          
          if (teamName) {
            const team = getTeamByName(teamName);
            
            if (team) {
              let numericIndex = 0;
              for (let i = 0; i < cells.length; i++) {
                const cellText = cells.eq(i).text().trim();
                const numericValue = parseInt(cellText) || parseFloat(cellText);
                
                if (!isNaN(numericValue)) {
                  switch (numericIndex) {
                    case 0: matchesPlayed = numericValue; break;
                    case 1: wins = numericValue; break;
                    case 2: losses = numericValue; break;
                    case 3: noResult = numericValue; break;
                    case 4: points = numericValue; break;
                    case 5: netRunRate = numericValue; break;
                  }
                  numericIndex++;
                }
              }
              
              pointsTable.push({
                team,
                matchesPlayed,
                wins,
                losses,
                noResult,
                points,
                netRunRate,
                position: index + 1
              });
            }
          }
        }
      } catch (error) {
        console.error('Error extracting points table row:', error);
      }
    });
    
    console.log(`Found ${pointsTable.length} teams in points table on iplt20.com`);
    return pointsTable;
  } catch (error) {
    console.error('Error extracting points table:', error);
    return [];
  }
}

async function extractSchedule($: cheerio.Root): Promise<Match[]> {
  try {
    const schedule: Match[] = [];
    
    const scheduleElements = $('.schedule-item, .fixture-item, .match-item, .match-card, .fixture-card');
    
    scheduleElements.each((index, element) => {
      try {
        const $item = $(element);
        const homeTeamName = $item.find('.team1, .home-team, .team-name:first, .team:first').text().trim();
        const awayTeamName = $item.find('.team2, .away-team, .team-name:last, .team:last').text().trim();
        const venue = $item.find('.venue, .match-venue, .location, .stadium').text().trim();
        const time = $item.find('.time, .match-time, .start-time, .schedule-time').text().trim();
        const date = $item.find('.date, .match-date, .schedule-date').text().trim();
        const status = $item.find('.status, .match-status, .live-indicator').text().trim().toLowerCase();
        const homeTeam = getTeamByName(homeTeamName);
        const awayTeam = getTeamByName(awayTeamName);
        
        if (homeTeam && awayTeam) {
          let matchStatus: 'upcoming' | 'live' | 'completed' = 'upcoming';
          if (status.includes('live') || status.includes('in progress')) {
            matchStatus = 'live';
          } else if (status.includes('completed') || status.includes('finished') || status.includes('result')) {
            matchStatus = 'completed';
          }
          
          schedule.push({
            id: `schedule-${index}`,
            matchNumber: `Match ${index + 1}`,
            homeTeam,
            awayTeam,
            venue: venue || 'TBD',
            date: date || new Date().toISOString().split('T')[0],
            time: time || 'TBD',
            status: matchStatus,
            series: 'IPL 2025'
          });
        }
      } catch (error) {
        console.error('Error extracting schedule item:', error);
      }
    });
    
    console.log(`Found ${schedule.length} matches in schedule on iplt20.com`);
    return schedule;
  } catch (error) {
    console.error('Error extracting schedule:', error);
    return [];
  }
}

function getTeamByName(teamName: string): Team | undefined {
  if (!teamName) return undefined;
  
  const exactMatch = teamMapping[teamName.toUpperCase()];
  if (exactMatch) return exactMatch;
  
  for (const [key, team] of Object.entries(teamMapping)) {
    if (teamName.toLowerCase().includes(key.toLowerCase()) || 
        team.name.toLowerCase().includes(teamName.toLowerCase())) {
      return team;
    }
  }
  
  return undefined;
}

export async function GET() {
  try {
    const now = Date.now();
    
    if (cachedData && (now - lastFetchTime) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: cachedData,
        lastUpdated: cachedData.lastUpdated
      } as ScrapingResult);
    }

    const data = await scrapeIPLData();
    cachedData = data;
    lastFetchTime = now;

    return NextResponse.json({
      success: true,
      data,
      lastUpdated: data.lastUpdated
    } as ScrapingResult);

  } catch (error) {
    console.error('API Error:', error);
    
    const fallbackData = cachedData || dummyData;
    
    return NextResponse.json({
      success: false,
      data: fallbackData,
      error: error instanceof Error ? error.message : 'Unknown error',
      lastUpdated: fallbackData.lastUpdated
    } as ScrapingResult);
  }
}
