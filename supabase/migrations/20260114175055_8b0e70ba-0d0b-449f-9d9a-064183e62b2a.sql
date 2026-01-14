-- INFERNO ENGINE: Real Data Schema

-- 1. Fighters table
CREATE TABLE public.fighters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id TEXT UNIQUE,
  name TEXT NOT NULL,
  nickname TEXT,
  record TEXT,
  age INTEGER,
  height TEXT,
  reach TEXT,
  stance TEXT,
  sport TEXT NOT NULL CHECK (sport IN ('ufc', 'boxing')),
  wins_total INTEGER DEFAULT 0,
  wins_ko INTEGER DEFAULT 0,
  wins_sub INTEGER DEFAULT 0,
  wins_dec INTEGER DEFAULT 0,
  losses_total INTEGER DEFAULT 0,
  losses_ko INTEGER DEFAULT 0,
  losses_sub INTEGER DEFAULT 0,
  losses_dec INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  weight_class TEXT,
  country TEXT,
  image_url TEXT,
  data_source TEXT,
  data_confidence TEXT DEFAULT 'LOW' CHECK (data_confidence IN ('HIGH', 'MEDIUM', 'LOW')),
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. Fight history table
CREATE TABLE public.fight_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fighter_id UUID REFERENCES public.fighters(id) ON DELETE CASCADE,
  opponent_name TEXT NOT NULL,
  opponent_id UUID REFERENCES public.fighters(id),
  result TEXT NOT NULL CHECK (result IN ('W', 'L', 'NC', 'D')),
  method TEXT NOT NULL,
  round INTEGER,
  event_name TEXT,
  fight_date DATE,
  data_source TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. Events table
CREATE TABLE public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id TEXT UNIQUE,
  name TEXT NOT NULL,
  sport TEXT NOT NULL CHECK (sport IN ('ufc', 'boxing')),
  event_date TIMESTAMP WITH TIME ZONE,
  venue TEXT,
  location TEXT,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'completed', 'cancelled')),
  data_source TEXT,
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Fights (matchups) table
CREATE TABLE public.fights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id TEXT UNIQUE,
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  fighter1_id UUID REFERENCES public.fighters(id),
  fighter2_id UUID REFERENCES public.fighters(id),
  fighter1_name TEXT NOT NULL,
  fighter2_name TEXT NOT NULL,
  weight_class TEXT,
  is_main_event BOOLEAN DEFAULT false,
  scheduled_rounds INTEGER,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
  winner_id UUID REFERENCES public.fighters(id),
  result_method TEXT,
  result_round INTEGER,
  data_source TEXT,
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. Odds table
CREATE TABLE public.odds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fight_id UUID REFERENCES public.fights(id) ON DELETE CASCADE,
  bookmaker TEXT NOT NULL,
  bookmaker_key TEXT,
  fighter1_odds INTEGER,
  fighter2_odds INTEGER,
  market_type TEXT DEFAULT 'h2h',
  is_pinnacle BOOLEAN DEFAULT false,
  last_update TIMESTAMP WITH TIME ZONE,
  data_source TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. Combat Reads (CIE Analysis)
CREATE TABLE public.combat_reads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fight_id UUID REFERENCES public.fights(id) ON DELETE CASCADE,
  fighter1_id UUID REFERENCES public.fighters(id),
  fighter2_id UUID REFERENCES public.fighters(id),
  predicted_winner_id UUID REFERENCES public.fighters(id),
  predicted_winner_name TEXT NOT NULL,
  combat_score NUMERIC(5,2) NOT NULL,
  confidence NUMERIC(5,2) NOT NULL,
  likely_finish TEXT,
  
  -- CIE Factors for Fighter 1
  f1_momentum NUMERIC(5,2),
  f1_victory_method NUMERIC(5,2),
  f1_loss_method NUMERIC(5,2),
  f1_durability NUMERIC(5,2),
  f1_style_matchup NUMERIC(5,2),
  f1_age_wear NUMERIC(5,2),
  f1_total_score NUMERIC(5,2),
  
  -- CIE Factors for Fighter 2
  f2_momentum NUMERIC(5,2),
  f2_victory_method NUMERIC(5,2),
  f2_loss_method NUMERIC(5,2),
  f2_durability NUMERIC(5,2),
  f2_style_matchup NUMERIC(5,2),
  f2_age_wear NUMERIC(5,2),
  f2_total_score NUMERIC(5,2),
  
  -- Reasoning
  reasoning JSONB DEFAULT '[]'::jsonb,
  f1_strengths JSONB DEFAULT '[]'::jsonb,
  f1_weaknesses JSONB DEFAULT '[]'::jsonb,
  f2_strengths JSONB DEFAULT '[]'::jsonb,
  f2_weaknesses JSONB DEFAULT '[]'::jsonb,
  
  -- Meta
  algorithm_version TEXT DEFAULT 'CIE_v1.0',
  data_confidence TEXT DEFAULT 'LOW' CHECK (data_confidence IN ('HIGH', 'MEDIUM', 'LOW')),
  calculated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 7. Market Evaluations (Separate from CIE)
CREATE TABLE public.market_evaluations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  combat_read_id UUID REFERENCES public.combat_reads(id) ON DELETE CASCADE,
  fight_id UUID REFERENCES public.fights(id) ON DELETE CASCADE,
  
  -- Market data
  our_probability NUMERIC(5,2),
  implied_probability NUMERIC(5,2),
  best_odds INTEGER,
  bookmaker TEXT,
  
  -- Value metrics
  ev NUMERIC(5,2),
  kelly NUMERIC(5,2),
  edge NUMERIC(5,2),
  
  -- Decision
  pick_type TEXT CHECK (pick_type IN ('COMBAT_READ', 'VALUE_PLAY', 'KILL_SHOT', 'SKIP')),
  bet_allowed BOOLEAN DEFAULT false,
  block_reason TEXT,
  
  -- Bookmaker analysis
  bookmaker_count INTEGER DEFAULT 0,
  pinnacle_included BOOLEAN DEFAULT false,
  
  calculated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.fighters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fight_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.odds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combat_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_evaluations ENABLE ROW LEVEL SECURITY;

-- Public read access (this is public sports data)
CREATE POLICY "Public read access" ON public.fighters FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.fight_history FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.events FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.fights FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.odds FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.combat_reads FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.market_evaluations FOR SELECT USING (true);

-- Indexes for performance
CREATE INDEX idx_fighters_sport ON public.fighters(sport);
CREATE INDEX idx_fighters_name ON public.fighters(name);
CREATE INDEX idx_fights_event ON public.fights(event_id);
CREATE INDEX idx_fights_status ON public.fights(status);
CREATE INDEX idx_odds_fight ON public.odds(fight_id);
CREATE INDEX idx_combat_reads_fight ON public.combat_reads(fight_id);
CREATE INDEX idx_events_date ON public.events(event_date);

-- Updated at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_fighters_updated_at
  BEFORE UPDATE ON public.fighters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();