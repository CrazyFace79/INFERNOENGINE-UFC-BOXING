-- Add unique constraint for odds upsert
ALTER TABLE public.odds ADD CONSTRAINT odds_fight_id_bookmaker_unique UNIQUE (fight_id, bookmaker);