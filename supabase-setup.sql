-- ============================================================
-- Rival.ai – Supabase tábla setup
-- Futtasd ezt a Supabase Dashboard > SQL Editor-ban
-- ============================================================

-- 1. PROJECTS
CREATE TABLE public.projects (
  id          TEXT PRIMARY KEY,
  user_id     UUID NOT NULL DEFAULT auth.uid(),
  name        TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own projects"
  ON public.projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own projects"
  ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects"
  ON public.projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own projects"
  ON public.projects FOR DELETE USING (auth.uid() = user_id);

-- 2. COMPETITORS
CREATE TABLE public.competitors (
  id           TEXT PRIMARY KEY,
  user_id      UUID NOT NULL DEFAULT auth.uid(),
  project_id   TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  url          TEXT NOT NULL,
  screenshot   TEXT,
  analysis     JSONB,
  seo_analysis JSONB,
  added_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.competitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own competitors"
  ON public.competitors FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own competitors"
  ON public.competitors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own competitors"
  ON public.competitors FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own competitors"
  ON public.competitors FOR DELETE USING (auth.uid() = user_id);

-- 3. FAVORITES
CREATE TABLE public.favorites (
  id       TEXT PRIMARY KEY,
  user_id  UUID NOT NULL DEFAULT auth.uid(),
  name     TEXT NOT NULL,
  url      TEXT NOT NULL,
  note     TEXT DEFAULT '',
  added_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites"
  ON public.favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own favorites"
  ON public.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own favorites"
  ON public.favorites FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own favorites"
  ON public.favorites FOR DELETE USING (auth.uid() = user_id);

-- 4. INDEXES
CREATE INDEX idx_projects_user    ON public.projects(user_id);
CREATE INDEX idx_competitors_user ON public.competitors(user_id);
CREATE INDEX idx_competitors_proj ON public.competitors(project_id);
CREATE INDEX idx_favorites_user   ON public.favorites(user_id);
