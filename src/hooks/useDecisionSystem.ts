import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  calculateDecision, 
  type DecisionInput, 
  type DecisionOutput,
  type DecisionState 
} from '@/engines/infernoDecisionEngine';
import { 
  createInitialRiskState, 
  updateRiskState, 
  evaluateRisk,
  type UserRiskState,
  type RiskWarning 
} from '@/engines/userRiskEngine';
import { useState, useEffect, useCallback } from 'react';

export interface SystemDecision {
  fightId: string;
  decision: DecisionState;
  reason: string;
  reasons: string[];
  discardedReasons: string[];
  marketTrap: DecisionOutput['marketTrap'];
  canExport: boolean;
  showBetCTA: boolean;
}

function getSessionId(): string {
  let sessionId = sessionStorage.getItem('inferno_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('inferno_session_id', sessionId);
  }
  return sessionId;
}

export function useDefensiveDay() {
  return useQuery({
    queryKey: ['defensive-day'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('defensive_days')
        .select('*')
        .eq('date', today)
        .maybeSingle();

      if (error) throw error;
      
      return data || {
        isDefensive: false,
        reason: '',
        validPicksCount: 0,
        globalRiskScore: 0,
      };
    },
    staleTime: 60000,
  });
}

export function useUserRisk() {
  const [riskState, setRiskState] = useState<UserRiskState>(createInitialRiskState());
  const [warning, setWarning] = useState<RiskWarning | null>(null);
  const sessionId = getSessionId();

  useEffect(() => {
    const loadRiskState = async () => {
      const today = new Date().toISOString().split('T')[0];
      
      const { data } = await supabase
        .from('user_risk_tracking')
        .select('*')
        .eq('session_id', sessionId)
        .eq('date', today);

      if (data && data.length > 0) {
        const sportExposure: Record<string, number> = {};
        let totalStake = 0;
        let totalExposure = 0;
        let totalBets = 0;

        data.forEach(row => {
          sportExposure[row.sport] = row.exposure_amount || 0;
          totalStake += row.total_stake || 0;
          totalExposure += row.exposure_amount || 0;
          totalBets += row.bets_count || 0;
        });

        const newState: UserRiskState = {
          totalStake,
          exposureAmount: totalExposure,
          betsCount: totalBets,
          riskScore: data[0].risk_score || 0,
          riskExceeded: data[0].risk_exceeded || false,
          sportExposure,
        };

        setRiskState(newState);
        setWarning(evaluateRisk(newState));
      }
    };

    loadRiskState();
  }, [sessionId]);

  const addBet = useCallback(async (sport: string, stake: number, odds: number) => {
    const newState = updateRiskState(riskState, {
      sessionId,
      sport,
      stakeAmount: stake,
      odds,
    });

    setRiskState(newState);
    setWarning(evaluateRisk(newState));

    const today = new Date().toISOString().split('T')[0];
    
    await supabase
      .from('user_risk_tracking')
      .upsert({
        session_id: sessionId,
        date: today,
        sport,
        total_stake: newState.sportExposure[sport] || 0,
        exposure_amount: newState.sportExposure[sport] || 0,
        bets_count: 1,
        risk_score: newState.riskScore,
        risk_exceeded: newState.riskExceeded,
      }, {
        onConflict: 'session_id,date,sport',
      });
  }, [riskState, sessionId]);

  return {
    riskState,
    warning,
    addBet,
    isBlocked: warning?.blockNewBets || false,
  };
}

export function useTrackRecord() {
  return useQuery({
    queryKey: ['track-record'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('track_record')
        .select('*')
        .eq('period_type', 'all_time')
        .order('calculated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data; // Return null if no data — UI handles empty state
    },
    staleTime: 300000,
  });
}

/**
 * Calculate decision for a fight — binary APOSTAR / NO_APOSTAR
 */
export function calculateFightDecision(
  combatRead: {
    combat_score: number;
    confidence: number;
    data_confidence: string;
  } | null,
  marketEval: {
    edge: number | null;
    ev: number | null;
    kelly: number | null;
    best_odds: number | null;
    bookmaker_count: number;
    pinnacle_included: boolean;
  } | null,
  _userRiskScore?: number
): DecisionOutput {
  if (!combatRead) {
    return {
      decision: 'NO_APOSTAR',
      reason: 'Sin análisis CIE disponible',
      reasons: [],
      discardedReasons: ['Análisis no generado'],
      marketTrap: null,
      edgePostMarket: null,
      oddsVolatility: null,
      canExport: false,
      showBetCTA: false,
    };
  }

  const input: DecisionInput = {
    cieScore: combatRead.combat_score,
    confidence: combatRead.confidence,
    dataConfidence: combatRead.data_confidence as 'HIGH' | 'MEDIUM' | 'LOW',
    edge: marketEval?.edge ?? null,
    ev: marketEval?.ev ?? null,
    kelly: marketEval?.kelly ?? null,
    bestOdds: marketEval?.best_odds ?? null,
    bookmakerCount: marketEval?.bookmaker_count ?? 0,
    pinnacleIncluded: marketEval?.pinnacle_included ?? false,
  };

  return calculateDecision(input);
}
