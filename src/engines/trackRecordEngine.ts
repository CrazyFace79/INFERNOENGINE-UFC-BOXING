/**
 * TRACK RECORD ENGINE
 * 
 * Calculates and manages system performance metrics
 */

export interface BetRecord {
  id: string;
  pickType: 'KILL_SHOT' | 'VALUE_PLAY';
  sport: string;
  oddsAtPick: number;
  stakeUnits: number;
  result: 'WIN' | 'LOSS' | 'PUSH' | 'PENDING';
  profitLoss: number;
  eventDate: Date;
}

export interface TrackRecordMetrics {
  totalPicks: number;
  winningPicks: number;
  losingPicks: number;
  pushPicks: number;
  winRate: number;
  totalStake: number;
  totalReturn: number;
  roi: number;
  yield: number;
  maxDrawdown: number;
  currentDrawdown: number;
  eventsSkipped: number;
  eventsTotal: number;
  skipRate: number;
  longestWinStreak: number;
  longestLoseStreak: number;
  averageOdds: number;
}

export interface TrackRecordByCategory {
  byPickType: Record<string, TrackRecordMetrics>;
  bySport: Record<string, TrackRecordMetrics>;
  byOddsRange: Record<string, TrackRecordMetrics>;
  monthly: Array<{ month: string; metrics: TrackRecordMetrics }>;
}

function createEmptyMetrics(): TrackRecordMetrics {
  return {
    totalPicks: 0,
    winningPicks: 0,
    losingPicks: 0,
    pushPicks: 0,
    winRate: 0,
    totalStake: 0,
    totalReturn: 0,
    roi: 0,
    yield: 0,
    maxDrawdown: 0,
    currentDrawdown: 0,
    eventsSkipped: 0,
    eventsTotal: 0,
    skipRate: 0,
    longestWinStreak: 0,
    longestLoseStreak: 0,
    averageOdds: 0,
  };
}

function getOddsRange(odds: number): string {
  if (odds < 1.5) return '1.0-1.5';
  if (odds < 2.0) return '1.5-2.0';
  if (odds < 2.5) return '2.0-2.5';
  if (odds < 3.0) return '2.5-3.0';
  return '3.0+';
}

export function calculateMetrics(bets: BetRecord[]): TrackRecordMetrics {
  const metrics = createEmptyMetrics();
  
  const settledBets = bets.filter(b => b.result !== 'PENDING');
  
  if (settledBets.length === 0) return metrics;
  
  metrics.totalPicks = settledBets.length;
  metrics.winningPicks = settledBets.filter(b => b.result === 'WIN').length;
  metrics.losingPicks = settledBets.filter(b => b.result === 'LOSS').length;
  metrics.pushPicks = settledBets.filter(b => b.result === 'PUSH').length;
  metrics.winRate = (metrics.winningPicks / metrics.totalPicks) * 100;
  
  metrics.totalStake = settledBets.reduce((sum, b) => sum + b.stakeUnits, 0);
  metrics.totalReturn = settledBets.reduce((sum, b) => sum + b.profitLoss, 0);
  
  metrics.roi = metrics.totalStake > 0 
    ? (metrics.totalReturn / metrics.totalStake) * 100 
    : 0;
  
  metrics.yield = metrics.totalPicks > 0 
    ? (metrics.totalReturn / metrics.totalPicks) * 100 
    : 0;
  
  // Calculate drawdown
  let peak = 0;
  let balance = 0;
  let maxDD = 0;
  
  for (const bet of settledBets) {
    balance += bet.profitLoss;
    if (balance > peak) peak = balance;
    const dd = peak - balance;
    if (dd > maxDD) maxDD = dd;
  }
  
  metrics.maxDrawdown = maxDD;
  metrics.currentDrawdown = peak - balance;
  
  // Calculate streaks
  let currentWinStreak = 0;
  let currentLoseStreak = 0;
  let maxWinStreak = 0;
  let maxLoseStreak = 0;
  
  for (const bet of settledBets) {
    if (bet.result === 'WIN') {
      currentWinStreak++;
      currentLoseStreak = 0;
      if (currentWinStreak > maxWinStreak) maxWinStreak = currentWinStreak;
    } else if (bet.result === 'LOSS') {
      currentLoseStreak++;
      currentWinStreak = 0;
      if (currentLoseStreak > maxLoseStreak) maxLoseStreak = currentLoseStreak;
    }
  }
  
  metrics.longestWinStreak = maxWinStreak;
  metrics.longestLoseStreak = maxLoseStreak;
  
  // Average odds
  const totalOdds = settledBets.reduce((sum, b) => sum + b.oddsAtPick, 0);
  metrics.averageOdds = totalOdds / settledBets.length;
  
  return metrics;
}

export function calculateTrackRecordByCategory(
  bets: BetRecord[],
  eventsTotal: number,
  eventsSkipped: number
): TrackRecordByCategory {
  const byPickType: Record<string, TrackRecordMetrics> = {};
  const bySport: Record<string, TrackRecordMetrics> = {};
  const byOddsRange: Record<string, TrackRecordMetrics> = {};
  
  // Group by pick type
  const pickTypes = [...new Set(bets.map(b => b.pickType))];
  for (const type of pickTypes) {
    const typeBets = bets.filter(b => b.pickType === type);
    byPickType[type] = calculateMetrics(typeBets);
  }
  
  // Group by sport
  const sports = [...new Set(bets.map(b => b.sport))];
  for (const sport of sports) {
    const sportBets = bets.filter(b => b.sport === sport);
    bySport[sport] = calculateMetrics(sportBets);
  }
  
  // Group by odds range
  for (const bet of bets) {
    const range = getOddsRange(bet.oddsAtPick);
    if (!byOddsRange[range]) {
      byOddsRange[range] = createEmptyMetrics();
    }
  }
  
  const oddsRanges = [...new Set(bets.map(b => getOddsRange(b.oddsAtPick)))];
  for (const range of oddsRanges) {
    const rangeBets = bets.filter(b => getOddsRange(b.oddsAtPick) === range);
    byOddsRange[range] = calculateMetrics(rangeBets);
  }
  
  // Group by month
  const monthlyMap = new Map<string, BetRecord[]>();
  for (const bet of bets) {
    const monthKey = `${bet.eventDate.getFullYear()}-${String(bet.eventDate.getMonth() + 1).padStart(2, '0')}`;
    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, []);
    }
    monthlyMap.get(monthKey)!.push(bet);
  }
  
  const monthly = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, monthBets]) => ({
      month,
      metrics: calculateMetrics(monthBets),
    }));
  
  // Add skip rate to all metrics
  const skipRate = eventsTotal > 0 ? (eventsSkipped / eventsTotal) * 100 : 0;
  
  Object.values(byPickType).forEach(m => {
    m.eventsTotal = eventsTotal;
    m.eventsSkipped = eventsSkipped;
    m.skipRate = skipRate;
  });
  
  Object.values(bySport).forEach(m => {
    m.eventsTotal = eventsTotal;
    m.eventsSkipped = eventsSkipped;
    m.skipRate = skipRate;
  });
  
  return {
    byPickType,
    bySport,
    byOddsRange,
    monthly,
  };
}

export function generateTrackRecordCSV(metrics: TrackRecordMetrics): string {
  const headers = [
    'Métrica',
    'Valor',
  ].join(',');
  
  const rows = [
    ['Total Picks', metrics.totalPicks],
    ['Picks Ganadores', metrics.winningPicks],
    ['Picks Perdedores', metrics.losingPicks],
    ['Win Rate', `${metrics.winRate.toFixed(1)}%`],
    ['ROI', `${metrics.roi.toFixed(2)}%`],
    ['Yield', `${metrics.yield.toFixed(2)}%`],
    ['Max Drawdown', metrics.maxDrawdown.toFixed(2)],
    ['Eventos Sin Apostar', metrics.eventsSkipped],
    ['Skip Rate', `${metrics.skipRate.toFixed(1)}%`],
    ['Cuota Promedio', metrics.averageOdds.toFixed(2)],
    ['Racha Ganadora Máx', metrics.longestWinStreak],
    ['Racha Perdedora Máx', metrics.longestLoseStreak],
  ].map(row => row.join(',')).join('\n');
  
  return `${headers}\n${rows}`;
}
