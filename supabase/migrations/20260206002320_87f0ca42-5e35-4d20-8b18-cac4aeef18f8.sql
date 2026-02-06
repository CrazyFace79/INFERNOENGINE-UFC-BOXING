-- =====================================================
-- INFERNO ENGINE PRO - DECISION ANALYTICS PLATFORM
-- Complete Database Schema
-- =====================================================

-- 1. User Roles System (OWNER mode)
CREATE TYPE public.app_role AS ENUM ('user', 'pro', 'elite', 'owner');

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS for user_roles
CREATE POLICY "Users can view own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Only owners can manage roles"
ON public.user_roles FOR ALL
USING (public.has_role(auth.uid(), 'owner'));

-- 2. System Decisions Table
CREATE TYPE public.decision_state AS ENUM ('APOSTAR', 'OBSERVAR', 'NO_TOCAR');

CREATE TABLE public.system_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fight_id UUID NOT NULL,
    event_id UUID,
    decision decision_state NOT NULL DEFAULT 'OBSERVAR',
    cie_score NUMERIC,
    edge_post_market NUMERIC,
    odds_volatility NUMERIC,
    market_trap_detected BOOLEAN DEFAULT FALSE,
    market_trap_type TEXT,
    market_trap_reason TEXT,
    decision_reason TEXT NOT NULL,
    decision_reasons JSONB DEFAULT '[]'::jsonb,
    discarded_reasons JSONB DEFAULT '[]'::jsonb,
    calculated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    algorithm_version TEXT DEFAULT 'INFERNO_v2.0',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.system_decisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for decisions"
ON public.system_decisions FOR SELECT
USING (true);

-- 3. User Risk Tracking
CREATE TABLE public.user_risk_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id TEXT,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    sport TEXT NOT NULL,
    total_stake NUMERIC DEFAULT 0,
    exposure_amount NUMERIC DEFAULT 0,
    bets_count INTEGER DEFAULT 0,
    risk_score NUMERIC DEFAULT 0,
    risk_exceeded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(session_id, date, sport)
);

ALTER TABLE public.user_risk_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own risk"
ON public.user_risk_tracking FOR SELECT
USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own risk"
ON public.user_risk_tracking FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own risk"
ON public.user_risk_tracking FOR UPDATE
USING (auth.uid() = user_id OR user_id IS NULL);

-- 4. Track Record (System Performance Metrics)
CREATE TABLE public.track_record (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    period_type TEXT NOT NULL, -- 'daily', 'weekly', 'monthly', 'all_time'
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    sport TEXT NOT NULL,
    pick_type TEXT, -- 'KILL_SHOT', 'VALUE_PLAY', null for all
    odds_range TEXT, -- '1.5-2.0', '2.0-3.0', etc
    total_picks INTEGER DEFAULT 0,
    winning_picks INTEGER DEFAULT 0,
    losing_picks INTEGER DEFAULT 0,
    push_picks INTEGER DEFAULT 0,
    total_stake NUMERIC DEFAULT 0,
    total_return NUMERIC DEFAULT 0,
    roi NUMERIC DEFAULT 0,
    yield NUMERIC DEFAULT 0,
    max_drawdown NUMERIC DEFAULT 0,
    events_skipped INTEGER DEFAULT 0,
    events_total INTEGER DEFAULT 0,
    skip_rate NUMERIC DEFAULT 0,
    calculated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.track_record ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for track record"
ON public.track_record FOR SELECT
USING (true);

-- 5. Defensive Day Status
CREATE TABLE public.defensive_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL UNIQUE DEFAULT CURRENT_DATE,
    is_defensive BOOLEAN NOT NULL DEFAULT FALSE,
    reason TEXT,
    valid_picks_count INTEGER DEFAULT 0,
    global_risk_score NUMERIC DEFAULT 0,
    activated_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.defensive_days ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for defensive days"
ON public.defensive_days FOR SELECT
USING (true);

-- 6. System Audit Logs
CREATE TABLE public.system_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    session_id TEXT,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view all logs"
ON public.system_logs FOR SELECT
USING (public.has_role(auth.uid(), 'owner'));

CREATE POLICY "System can insert logs"
ON public.system_logs FOR INSERT
WITH CHECK (true);

-- 7. Market Traps Detection History
CREATE TABLE public.market_traps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fight_id UUID NOT NULL,
    trap_type TEXT NOT NULL, -- 'FAVORITO_INFLADO', 'STEAM_FALSO', 'MOVIMIENTO_SOSPECHOSO', 'CUOTA_ANZUELO'
    severity TEXT DEFAULT 'warning', -- 'warning', 'critical'
    detected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    opening_odds NUMERIC,
    current_odds NUMERIC,
    movement_percent NUMERIC,
    explanation TEXT NOT NULL,
    data_points JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.market_traps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for market traps"
ON public.market_traps FOR SELECT
USING (true);

-- 8. Bet History (for track record calculation)
CREATE TABLE public.bet_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fight_id UUID NOT NULL,
    event_id UUID,
    decision_id UUID REFERENCES public.system_decisions(id),
    pick_type TEXT NOT NULL, -- 'KILL_SHOT', 'VALUE_PLAY'
    fighter_picked TEXT NOT NULL,
    odds_at_pick NUMERIC NOT NULL,
    stake_units NUMERIC DEFAULT 1,
    result TEXT, -- 'WIN', 'LOSS', 'PUSH', 'PENDING'
    profit_loss NUMERIC,
    sport TEXT NOT NULL,
    event_date DATE NOT NULL,
    settled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.bet_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for bet history"
ON public.bet_history FOR SELECT
USING (true);

-- Create indexes for performance
CREATE INDEX idx_system_decisions_fight ON public.system_decisions(fight_id);
CREATE INDEX idx_system_decisions_decision ON public.system_decisions(decision);
CREATE INDEX idx_user_risk_date ON public.user_risk_tracking(date);
CREATE INDEX idx_track_record_period ON public.track_record(period_type, sport);
CREATE INDEX idx_market_traps_fight ON public.market_traps(fight_id);
CREATE INDEX idx_bet_history_event_date ON public.bet_history(event_date);
CREATE INDEX idx_system_logs_created ON public.system_logs(created_at);

-- Triggers for updated_at
CREATE TRIGGER update_user_roles_updated_at
BEFORE UPDATE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_risk_tracking_updated_at
BEFORE UPDATE ON public.user_risk_tracking
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();