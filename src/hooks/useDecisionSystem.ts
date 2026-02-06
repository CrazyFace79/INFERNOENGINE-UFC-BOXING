import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  calculateDecision, 
  type DecisionInput, 
  type DecisionOutput,
  type DecisionState 
} from '@/engines/infernoDecisionEngine';
import { evaluateDefensiveDay, type DefensiveDayOutput } from '@/engines/defensiveDayEngine';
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

// Get or create session ID for anonymous risk tracking
function getSessionId(): string {
  let sessionId = sessionStorage.getItem('inferno_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('inferno_session_id', sessionId);
  }
  return sessionId;
}

// Hook for system decisions
export function useSystemDecisions(sport: 'ufc' | 'boxing') {
  return useQuery({
    queryKey: ['system-decisions', sport],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_decisions')
        .select(`
          id,
          fight_id,
          decision,
          cie_score,
          edge_post_market,
          odds_volatility,
          market_trap_detected,
          market_trap_type,
          market_trap_reason,
          decision_reason,
          decision_reasons,
          discarded_reasons,
          calculated_at
        `)
        .order('calculated_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    staleTime: 30000,
  });
}

// Hook for defensive day status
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

// Hook for user risk tracking
export function useUserRisk() {
  const [riskState, setRiskState] = useState<UserRiskState>(createInitialRiskState());
  const [warning, setWarning] = useState<RiskWarning | null>(null);
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  // Load risk state from database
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

  // Update risk after placing bet
  const addBet = useCallback(async (sport: string, stake: number, odds: number) => {
    const newState = updateRiskState(riskState, {
      sessionId,
      sport,
      stakeAmount: stake,
      odds,
    });

    setRiskState(newState);
    setWarning(evaluateRisk(newState));

    // Persist to database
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

    queryClient.invalidateQueries({ queryKey: ['user-risk'] });
  }, [riskState, sessionId, queryClient]);

  return {
    riskState,
    warning,
    addBet,
    isBlocked: warning?.blockNewBets || false,
  };
}

// Hook for track record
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
      
      return data || {
        totalPicks: 0,
        winningPicks: 0,
        losingPicks: 0,
        pushPicks: 0,
        winRate: 0,
        roi: 0,
        yield: 0,
        maxDrawdown: 0,
        skipRate: 0,
        eventsSkipped: 0,
        eventsTotal: 0,
        averageOdds: 0,
        longestWinStreak: 0,
        longestLoseStreak: 0,
      };
    },
    staleTime: 300000, // 5 minutes
  });
}

// Hook for owner mode check
export function useOwnerMode() {
  const [isOwner, setIsOwner] = useState(false);
  const [ownerModeActive, setOwnerModeActive] = useState(false);

  useEffect(() => {
    const checkOwner = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'owner')
          .maybeSingle();

        setIsOwner(!!data);
      }
    };

    checkOwner();
  }, []);

  const toggleOwnerMode = useCallback((active: boolean) => {
    if (isOwner) {
      setOwnerModeActive(active);
      
      // Log owner mode activation
      supabase.from('system_logs').insert({
        action: active ? 'owner_mode_activated' : 'owner_mode_deactivated',
        entity_type: 'session',
        details: { timestamp: new Date().toISOString() },
      });
    }
  }, [isOwner]);

  return {
    isOwner,
    ownerModeActive,
    toggleOwnerMode,
  };
}

// Calculate decision for a fight based on combat read and market evaluation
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
  userRiskScore?: number
): DecisionOutput {
  if (!combatRead) {
    return {
      decision: 'NO_TOCAR',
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
    userRiskScore,
  };

  return calculateDecision(input);
}
