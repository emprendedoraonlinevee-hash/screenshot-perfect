CREATE TABLE public.game_saves (save_key text PRIMARY KEY, state jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.game_saves TO service_role;
ALTER TABLE public.game_saves ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.game_saves IS 'Private capability-scoped game saves; server validates a cryptographically random HttpOnly cookie and only accesses its SHA-256 key. No direct browser access.';