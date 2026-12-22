-- ============================================
-- INFERNO ENGINE PRO - Database Schema
-- ============================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- SUBSCRIPTIONS TABLE
-- Stores user subscription data
-- ============================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'FREE' CHECK (plan IN ('FREE', 'PRO', 'ELITE')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- FIGHTS TABLE
-- Stores fight data with model probabilities
-- ============================================
CREATE TABLE IF NOT EXISTS fights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_date DATE NOT NULL,
  sport TEXT NOT NULL CHECK (sport IN ('ufc', 'boxing')),
  fighter_a TEXT NOT NULL,
  fighter_b TEXT NOT NULL,
  odds DECIMAL(10, 4) NOT NULL,
  model_prob DECIMAL(5, 4), -- Can be NULL (no pick if null)
  bookmaker TEXT NOT NULL DEFAULT 'pinnacle',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PICK HISTORY TABLE
-- Stores historical picks for tracking
-- ============================================
CREATE TABLE IF NOT EXISTS pick_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fight_id UUID REFERENCES fights(id),
  event_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_date DATE NOT NULL,
  sport TEXT NOT NULL,
  fighter TEXT NOT NULL,
  opponent TEXT NOT NULL,
  odds DECIMAL(10, 4) NOT NULL,
  implied_prob DECIMAL(5, 4) NOT NULL,
  model_prob DECIMAL(5, 4) NOT NULL,
  ev DECIMAL(10, 6) NOT NULL,
  confidence DECIMAL(5, 2) NOT NULL,
  pick_type TEXT NOT NULL CHECK (pick_type IN ('GODMODE', 'VALUE')),
  stake DECIMAL(5, 2) NOT NULL,
  result TEXT CHECK (result IN ('WIN', 'LOSS', 'PUSH')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fights ENABLE ROW LEVEL SECURITY;
ALTER TABLE pick_history ENABLE ROW LEVEL SECURITY;

-- ============================================
-- SUBSCRIPTIONS POLICIES
-- ============================================

-- Users can read their own subscription
CREATE POLICY "Users can read own subscription"
  ON subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own subscription (on signup)
CREATE POLICY "Users can insert own subscription"
  ON subscriptions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Only service role can update subscriptions (via webhooks)
CREATE POLICY "Service role can update subscriptions"
  ON subscriptions
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================
-- FIGHTS POLICIES
-- All authenticated users can read fights
-- ============================================

CREATE POLICY "Authenticated users can read fights"
  ON fights
  FOR SELECT
  TO authenticated
  USING (true);

-- Only service role can insert/update fights
CREATE POLICY "Service role can manage fights"
  ON fights
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================
-- PICK HISTORY POLICIES
-- All authenticated users can read history
-- ============================================

CREATE POLICY "Authenticated users can read pick history"
  ON pick_history
  FOR SELECT
  TO authenticated
  USING (true);

-- Only service role can insert pick history
CREATE POLICY "Service role can manage pick history"
  ON pick_history
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_fights_event_date ON fights(event_date);
CREATE INDEX idx_fights_sport ON fights(sport);
CREATE INDEX idx_pick_history_event_date ON pick_history(event_date);
CREATE INDEX idx_pick_history_created_at ON pick_history(created_at);

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER fights_updated_at
  BEFORE UPDATE ON fights
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- AUTO-CREATE SUBSCRIPTION ON USER SIGNUP
-- ============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan, status)
  VALUES (NEW.id, 'FREE', 'active');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
