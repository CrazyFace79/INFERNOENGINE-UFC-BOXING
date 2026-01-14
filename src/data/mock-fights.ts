import type { Fighter, PickCard, CombatRead, ValuePlay, PickType } from '@/types/combat';
import { analyzeFight } from '@/lib/combat-intelligence-engine';
import { evaluateMarket, qualifiesForMarket } from '@/lib/market-value-engine';

// Mock UFC Fighters
const ufcFighters: Record<string, Fighter> = {
  'alex-pereira': {
    id: 'alex-pereira',
    name: 'Alex Pereira',
    nickname: 'Poatan',
    record: '11-2-0',
    age: 37,
    height: '6\'4"',
    reach: '79"',
    stance: 'Orthodox',
    wins: { total: 11, ko: 8, sub: 0, dec: 3 },
    losses: { total: 2, ko: 0, sub: 0, dec: 2 },
    streak: 5,
    lastFights: [
      { opponent: 'Jamahal Hill', result: 'W', method: 'KO/TKO', round: 1, date: '2024-04-13' },
      { opponent: 'Jamahal Hill', result: 'W', method: 'KO/TKO', round: 1, date: '2023-11-11' },
      { opponent: 'Jan Blachowicz', result: 'W', method: 'KO/TKO', round: 2, date: '2023-07-29' },
    ],
  },
  'magomed-ankalaev': {
    id: 'magomed-ankalaev',
    name: 'Magomed Ankalaev',
    nickname: '',
    record: '19-1-1',
    age: 31,
    height: '6\'3"',
    reach: '75"',
    stance: 'Orthodox',
    wins: { total: 19, ko: 10, sub: 1, dec: 8 },
    losses: { total: 1, ko: 1, sub: 0, dec: 0 },
    streak: 12,
    lastFights: [
      { opponent: 'Johnny Walker', result: 'W', method: 'KO/TKO', round: 1, date: '2024-01-20' },
      { opponent: 'Jan Blachowicz', result: 'W', method: 'DEC', round: 5, date: '2023-09-02' },
    ],
  },
  'islam-makhachev': {
    id: 'islam-makhachev',
    name: 'Islam Makhachev',
    nickname: '',
    record: '26-1-0',
    age: 32,
    height: '5\'10"',
    reach: '70.5"',
    stance: 'Southpaw',
    wins: { total: 26, ko: 5, sub: 12, dec: 9 },
    losses: { total: 1, ko: 1, sub: 0, dec: 0 },
    streak: 14,
    lastFights: [
      { opponent: 'Dustin Poirier', result: 'W', method: 'SUB', round: 5, date: '2024-06-01' },
      { opponent: 'Alexander Volkanovski', result: 'W', method: 'KO/TKO', round: 1, date: '2024-02-17' },
    ],
  },
  'arman-tsarukyan': {
    id: 'arman-tsarukyan',
    name: 'Arman Tsarukyan',
    nickname: 'Ahalkalakets',
    record: '22-3-0',
    age: 27,
    height: '5\'8"',
    reach: '72"',
    stance: 'Orthodox',
    wins: { total: 22, ko: 8, sub: 4, dec: 10 },
    losses: { total: 3, ko: 0, sub: 1, dec: 2 },
    streak: 7,
    lastFights: [
      { opponent: 'Charles Oliveira', result: 'W', method: 'DEC', round: 5, date: '2024-04-13' },
      { opponent: 'Beneil Dariush', result: 'W', method: 'KO/TKO', round: 2, date: '2023-12-16' },
    ],
  },
  'sean-strickland': {
    id: 'sean-strickland',
    name: 'Sean Strickland',
    nickname: 'Tarzan',
    record: '29-6-0',
    age: 33,
    height: '6\'1"',
    reach: '76"',
    stance: 'Southpaw',
    wins: { total: 29, ko: 12, sub: 2, dec: 15 },
    losses: { total: 6, ko: 3, sub: 0, dec: 3 },
    streak: 2,
    lastFights: [
      { opponent: 'Paulo Costa', result: 'W', method: 'DEC', round: 5, date: '2024-06-01' },
      { opponent: 'Dricus Du Plessis', result: 'L', method: 'DEC', round: 5, date: '2024-01-20' },
    ],
  },
  'khamzat-chimaev': {
    id: 'khamzat-chimaev',
    name: 'Khamzat Chimaev',
    nickname: 'Borz',
    record: '13-0-0',
    age: 30,
    height: '6\'2"',
    reach: '75"',
    stance: 'Orthodox',
    wins: { total: 13, ko: 6, sub: 6, dec: 1 },
    losses: { total: 0, ko: 0, sub: 0, dec: 0 },
    streak: 13,
    lastFights: [
      { opponent: 'Kamaru Usman', result: 'W', method: 'DEC', round: 3, date: '2023-10-21' },
      { opponent: 'Kevin Holland', result: 'W', method: 'SUB', round: 1, date: '2022-09-10' },
    ],
  },
};

// Mock Boxing Fighters
const boxingFighters: Record<string, Fighter> = {
  'terence-crawford': {
    id: 'terence-crawford',
    name: 'Terence Crawford',
    nickname: 'Bud',
    record: '40-0-0',
    age: 36,
    height: '5\'8"',
    reach: '74"',
    stance: 'Switch',
    wins: { total: 40, ko: 31, sub: 0, dec: 9 },
    losses: { total: 0, ko: 0, sub: 0, dec: 0 },
    streak: 40,
    lastFights: [
      { opponent: 'Errol Spence Jr', result: 'W', method: 'TKO', round: 9, date: '2023-07-29' },
      { opponent: 'David Avanesyan', result: 'W', method: 'TKO', round: 6, date: '2022-12-10' },
    ],
  },
  'canelo-alvarez': {
    id: 'canelo-alvarez',
    name: 'Canelo Alvarez',
    nickname: 'Canelo',
    record: '61-2-2',
    age: 33,
    height: '5\'8"',
    reach: '70.5"',
    stance: 'Orthodox',
    wins: { total: 61, ko: 39, sub: 0, dec: 22 },
    losses: { total: 2, ko: 0, sub: 0, dec: 2 },
    streak: 2,
    lastFights: [
      { opponent: 'Jermell Charlo', result: 'W', method: 'UD', round: 12, date: '2023-09-30' },
      { opponent: 'John Ryder', result: 'W', method: 'UD', round: 12, date: '2023-05-06' },
    ],
  },
  'david-benavidez': {
    id: 'david-benavidez',
    name: 'David Benavidez',
    nickname: 'El Bandera Roja',
    record: '28-0-0',
    age: 27,
    height: '6\'1"',
    reach: '75"',
    stance: 'Orthodox',
    wins: { total: 28, ko: 24, sub: 0, dec: 4 },
    losses: { total: 0, ko: 0, sub: 0, dec: 0 },
    streak: 28,
    lastFights: [
      { opponent: 'Demetrius Andrade', result: 'W', method: 'TKO', round: 6, date: '2024-02-03' },
      { opponent: 'Caleb Plant', result: 'W', method: 'UD', round: 12, date: '2023-03-25' },
    ],
  },
  'gervonta-davis': {
    id: 'gervonta-davis',
    name: 'Gervonta Davis',
    nickname: 'Tank',
    record: '29-0-0',
    age: 29,
    height: '5\'5"',
    reach: '67.5"',
    stance: 'Southpaw',
    wins: { total: 29, ko: 27, sub: 0, dec: 2 },
    losses: { total: 0, ko: 0, sub: 0, dec: 0 },
    streak: 29,
    lastFights: [
      { opponent: 'Frank Martin', result: 'W', method: 'KO/TKO', round: 8, date: '2024-06-15' },
      { opponent: 'Ryan Garcia', result: 'W', method: 'KO/TKO', round: 7, date: '2023-04-22' },
    ],
  },
  'shakur-stevenson': {
    id: 'shakur-stevenson',
    name: 'Shakur Stevenson',
    nickname: '',
    record: '21-0-0',
    age: 27,
    height: '5\'8"',
    reach: '68"',
    stance: 'Southpaw',
    wins: { total: 21, ko: 10, sub: 0, dec: 11 },
    losses: { total: 0, ko: 0, sub: 0, dec: 0 },
    streak: 21,
    lastFights: [
      { opponent: 'Edwin De Los Santos', result: 'W', method: 'UD', round: 12, date: '2024-02-24' },
      { opponent: 'Oscar Valdez', result: 'W', method: 'UD', round: 12, date: '2022-04-30' },
    ],
  },
  'ryan-garcia': {
    id: 'ryan-garcia',
    name: 'Ryan Garcia',
    nickname: 'KingRy',
    record: '24-1-0',
    age: 25,
    height: '5\'10"',
    reach: '70"',
    stance: 'Orthodox',
    wins: { total: 24, ko: 20, sub: 0, dec: 4 },
    losses: { total: 1, ko: 1, sub: 0, dec: 0 },
    streak: -1,
    lastFights: [
      { opponent: 'Devin Haney', result: 'W', method: 'DEC', round: 12, date: '2024-04-20' },
      { opponent: 'Gervonta Davis', result: 'L', method: 'KO/TKO', round: 7, date: '2023-04-22' },
    ],
  },
};

// Generate UFC Picks
export function generateUFCPicks(): PickCard[] {
  const fights = [
    { f1: ufcFighters['alex-pereira'], f2: ufcFighters['magomed-ankalaev'], event: 'UFC 314', date: '2025-02-15', hasMarket: true },
    { f1: ufcFighters['islam-makhachev'], f2: ufcFighters['arman-tsarukyan'], event: 'UFC 315', date: '2025-03-08', hasMarket: true },
    { f1: ufcFighters['khamzat-chimaev'], f2: ufcFighters['sean-strickland'], event: 'UFC 316', date: '2025-04-12', hasMarket: false },
  ];

  return fights.map((fight) => {
    const combatRead = analyzeFight(
      fight.f1,
      fight.f2,
      'ufc',
      fight.event,
      fight.date
    );

    let valuePlay: ValuePlay | undefined;
    let pickType: PickType = 'COMBAT_READ';
    let marketStatus: 'NO_MARKET' | 'NOT_BETTABLE' | 'BET_ALLOWED' = 'NO_MARKET';

    if (fight.hasMarket && qualifiesForMarket(combatRead)) {
      // Mock market data
      valuePlay = evaluateMarket(combatRead, {
        fighter1Odds: -180,
        fighter2Odds: +150,
        bookmakers: ['Pinnacle', 'Bet365', 'DraftKings', 'FanDuel'],
      });

      if (valuePlay.betAllowed) {
        marketStatus = 'BET_ALLOWED';
        pickType = valuePlay.pickType;
      } else {
        marketStatus = 'NOT_BETTABLE';
        pickType = 'SKIP';
      }
    }

    return {
      id: `ufc-${fight.f1.id}-${fight.f2.id}`,
      sport: 'ufc' as const,
      eventName: fight.event,
      eventDate: fight.date,
      fighter1: fight.f1,
      fighter2: fight.f2,
      combatRead,
      valuePlay,
      pickType,
      marketStatus,
    };
  });
}

// Generate Boxing Picks
export function generateBoxingPicks(): PickCard[] {
  const fights = [
    { f1: boxingFighters['terence-crawford'], f2: boxingFighters['canelo-alvarez'], event: 'Undisputed PPV', date: '2025-05-03', hasMarket: true },
    { f1: boxingFighters['david-benavidez'], f2: boxingFighters['canelo-alvarez'], event: 'PBC on Prime', date: '2025-09-14', hasMarket: false },
    { f1: boxingFighters['gervonta-davis'], f2: boxingFighters['shakur-stevenson'], event: 'Showtime PPV', date: '2025-07-19', hasMarket: true },
  ];

  return fights.map((fight) => {
    const combatRead = analyzeFight(
      fight.f1,
      fight.f2,
      'boxing',
      fight.event,
      fight.date
    );

    let valuePlay: ValuePlay | undefined;
    let pickType: PickType = 'COMBAT_READ';
    let marketStatus: 'NO_MARKET' | 'NOT_BETTABLE' | 'BET_ALLOWED' = 'NO_MARKET';

    if (fight.hasMarket && qualifiesForMarket(combatRead)) {
      valuePlay = evaluateMarket(combatRead, {
        fighter1Odds: -150,
        fighter2Odds: +130,
        bookmakers: ['Pinnacle', 'BetMGM', 'Caesars', 'Bovada'],
      });

      if (valuePlay.betAllowed) {
        marketStatus = 'BET_ALLOWED';
        pickType = valuePlay.pickType;
      } else {
        marketStatus = 'NOT_BETTABLE';
        pickType = 'SKIP';
      }
    }

    return {
      id: `boxing-${fight.f1.id}-${fight.f2.id}`,
      sport: 'boxing' as const,
      eventName: fight.event,
      eventDate: fight.date,
      fighter1: fight.f1,
      fighter2: fight.f2,
      combatRead,
      valuePlay,
      pickType,
      marketStatus,
    };
  });
}
