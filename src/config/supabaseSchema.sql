-- This file is for documentation and reference.
-- Use the <type="database"> tag to execute SQL against the database.

-- =================================================================
-- UFC Tables
-- =================================================================
CREATE TABLE fighters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    nickname TEXT,
    record TEXT,
    age INT,
    height_cm NUMERIC,
    weight_kg NUMERIC,
    reach_cm NUMERIC,
    stance TEXT,
    significant_strikes_landed_per_min NUMERIC,
    significant_striking_accuracy NUMERIC,
    significant_strikes_absorbed_per_min NUMERIC,
    significant_strike_defence NUMERIC,
    average_takedowns_landed_per_15_min NUMERIC,
    takedown_accuracy NUMERIC,
    takedown_defense NUMERIC,
    average_submissions_attempted_per_15_min NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE fights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES ufc_events(id),
    fighter1_id UUID REFERENCES fighters(id),
    fighter2_id UUID REFERENCES fighters(id),
    weight_class TEXT,
    status TEXT,
    result TEXT,
    scheduled_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ufc_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    location TEXT,
    venue TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =================================================================
-- Football Tables
-- =================================================================
CREATE TABLE football_leagues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    country TEXT,
    season TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE football_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    country TEXT,
    league_id UUID REFERENCES football_leagues(id),
    venue_name TEXT,
    venue_capacity INT,
    manager_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE football_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    league_id UUID REFERENCES football_leagues(id),
    home_team_id UUID REFERENCES football_teams(id),
    away_team_id UUID REFERENCES football_teams(id),
    match_date TIMESTAMPTZ NOT NULL,
    status TEXT,
    home_score INT,
    away_score INT,
    referee TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =================================================================
-- NBA Tables
-- =================================================================
CREATE TABLE nba_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    abbreviation TEXT,
    city TEXT,
    conference TEXT,
    division TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE nba_players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    team_id UUID REFERENCES nba_teams(id),
    position TEXT,
    jersey_number INT,
    height_ft INT,
    height_in INT,
    weight_lbs INT,
    date_of_birth DATE,
    college TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE nba_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    home_team_id UUID REFERENCES nba_teams(id),
    away_team_id UUID REFERENCES nba_teams(id),
    game_date TIMESTAMPTZ NOT NULL,
    status TEXT,
    home_team_score INT,
    away_team_score INT,
    venue TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =================================================================
-- Core Application Tables
-- =================================================================
-- 'predictions', 'user_feedback', and 'settings' tables already exist.

CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_name TEXT NOT NULL UNIQUE,
    api_key TEXT NOT NULL,
    usage_limit INT,
    last_used TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_name TEXT NOT NULL,
    status TEXT NOT NULL, -- 'SUCCESS', 'FAILURE'
    message TEXT,
    records_added INT,
    records_updated INT,
    sync_duration_ms INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL, -- e.g., 'VALUE_OPPORTUNITY', 'INJURY_UPDATE'
    message TEXT NOT NULL,
    details JSONB,
    severity TEXT, -- e.g., 'LOW', 'MEDIUM', 'HIGH'
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);