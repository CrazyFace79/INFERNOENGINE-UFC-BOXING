import ufcData from '@/mock/ufc.json';
import footballData from '@/mock/football.json';
import nbaData from '@/mock/nba.json';
import ufcUpcomingData from '@/mock/ufc_upcoming.json';
import footballUpcomingData from '@/mock/football_upcoming.json';
import nbaUpcomingData from '@/mock/nba_upcoming.json';
import boxingUpcomingData from '@/mock/boxing_upcoming.json';
import k1UpcomingData from '@/mock/k1_upcoming.json';
import tennisUpcomingData from '@/mock/tennis_upcoming.json';
import nflUpcomingData from '@/mock/nfl_upcoming.json';
import nhlUpcomingData from '@/mock/nhl_upcoming.json';
import mlbUpcomingData from '@/mock/mlb_upcoming.json';
import f1UpcomingData from '@/mock/f1_upcoming.json';
import motogpUpcomingData from '@/mock/motogp_upcoming.json';
import esportsUpcomingData from '@/mock/esports_upcoming.json';


// --- New Upcoming Events Function ---
export const getUpcomingEvents = (sport) => {
  switch (sport) {
    case 'ufc':
      return ufcUpcomingData.events;
    case 'football':
      return footballUpcomingData.matches;
    case 'nba':
      return nbaUpcomingData.games;
    case 'boxing':
      return boxingUpcomingData.events;
    case 'k1':
      return k1UpcomingData.events;
    case 'tennis':
      return tennisUpcomingData.events;
    case 'nfl':
      return nflUpcomingData.events;
    case 'nhl':
      return nhlUpcomingData.events;
    case 'mlb':
      return mlbUpcomingData.events;
    case 'f1':
      return f1UpcomingData.events;
    case 'motogp':
      return motogpUpcomingData.events;
    case 'esports':
      return esportsUpcomingData.events;
    default:
      return [];
  }
};
// Datos de eventos por deporte (usado por useSportData)
export const getSportData = async (sport) => getUpcomingEvents(sport) || [];
