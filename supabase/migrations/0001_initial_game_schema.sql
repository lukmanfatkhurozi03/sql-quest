-- SQL Quest: Initial Game Schema, RLS Policies & RPC Functions
-- Jalankan lewat Supabase CLI (`supabase db push`) atau Supabase SQL Editor.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  avatar_id text NOT NULL DEFAULT 'boy_glasses',
  total_xp integer NOT NULL DEFAULT 0,
  total_stars integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  last_played_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. CHAPTERS
CREATE TABLE IF NOT EXISTS public.chapters (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text NOT NULL,
  theme text NOT NULL CHECK (theme IN ('classroom', 'cafe_shop', 'analyst_office')),
  order_index integer NOT NULL,
  required_stars integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true
);

-- 3. LEVELS
CREATE TABLE IF NOT EXISTS public.levels (
  id text PRIMARY KEY,
  chapter_id text NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  order_index integer NOT NULL,
  title text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  topics text[] NOT NULL DEFAULT '{}',
  mission_brief text NOT NULL,
  setup_sql text NOT NULL,
  schema_preview jsonb NOT NULL DEFAULT '[]',
  scene_config jsonb NOT NULL,
  starter_sql text NOT NULL DEFAULT '',
  solution_sql text NOT NULL,
  hints jsonb NOT NULL DEFAULT '[]',
  explanation_md text NOT NULL,
  grading_config jsonb NOT NULL DEFAULT '{"orderSensitive": false, "strictColumnNames": false, "floatTolerance": 0.01}',
  base_xp integer NOT NULL DEFAULT 50,
  is_published boolean NOT NULL DEFAULT true
);

-- 4. USER LEVEL PROGRESS
CREATE TABLE IF NOT EXISTS public.user_level_progress (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_id text NOT NULL REFERENCES public.levels(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('in_progress', 'completed')),
  stars integer NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 3),
  best_sql text,
  attempts_count integer NOT NULL DEFAULT 1,
  hints_used integer NOT NULL DEFAULT 0,
  xp_earned integer NOT NULL DEFAULT 0,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, level_id)
);

-- 5. SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  level_id text NOT NULL REFERENCES public.levels(id) ON DELETE CASCADE,
  submitted_sql text NOT NULL,
  is_correct boolean NOT NULL,
  feedback_type text,
  execution_time_ms integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. BADGES & USER BADGES
CREATE TABLE IF NOT EXISTS public.badges (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL,
  xp_reward integer NOT NULL DEFAULT 50
);

CREATE TABLE IF NOT EXISTS public.user_badges (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id text NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

-- TRIGGER: Auto-create profile on auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_username text;
BEGIN
  v_username := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'username'), ''),
    'analis_' || substr(replace(NEW.id::text, '-', ''), 1, 8)
  );
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, v_username)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ROW LEVEL SECURITY (WAJIB DI SEMUA TABEL)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_level_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Profiles: user hanya bisa membaca & mengubah username/avatar miliknya sendiri
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own_safe" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Lindungi kolom skor agar tidak bisa dimanipulasi langsung dari client
CREATE OR REPLACE FUNCTION public.protect_profile_stats()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_setting('role', true) = 'authenticated' THEN
    NEW.total_xp := OLD.total_xp;
    NEW.total_stars := OLD.total_stars;
    NEW.current_streak := OLD.current_streak;
    NEW.longest_streak := OLD.longest_streak;
    NEW.last_played_date := OLD.last_played_date;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_stats ON public.profiles;
CREATE TRIGGER trg_protect_profile_stats
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_stats();

-- Chapters, Levels, Badges: publik bisa SELECT yang published
CREATE POLICY "chapters_select_published" ON public.chapters
  FOR SELECT USING (is_published = true);

CREATE POLICY "levels_select_published" ON public.levels
  FOR SELECT USING (is_published = true);

CREATE POLICY "badges_select_all" ON public.badges
  FOR SELECT USING (true);

-- User Progress, Submissions, User Badges: milik sendiri
CREATE POLICY "progress_select_own" ON public.user_level_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "submissions_select_own" ON public.submissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "submissions_insert_own" ON public.submissions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_badges_select_own" ON public.user_badges
  FOR SELECT USING (auth.uid() = user_id);

-- RPC: Complete Level (Atomik: hitung bintang, XP, streak & unlock badges)
CREATE OR REPLACE FUNCTION public.complete_level(
  p_level_id text,
  p_sql text,
  p_attempts integer,
  p_hints_used integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_base_xp integer;
  v_new_stars integer;
  v_new_xp integer;
  v_prev_stars integer := 0;
  v_prev_xp integer := 0;
  v_delta_stars integer := 0;
  v_delta_xp integer := 0;
  v_today date := (now() AT TIME ZONE 'Asia/Jakarta')::date;
  v_last_played date;
  v_curr_streak integer;
  v_long_streak integer;
  v_completed_count integer;
  v_three_star_count integer;
  v_unlocked_badges text[] := '{}';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT base_xp INTO v_base_xp FROM public.levels WHERE id = p_level_id;
  IF v_base_xp IS NULL THEN
    v_base_xp := 50;
  END IF;

  -- Kalkulasi bintang: 3 bintang (<=2 percobaan & 0 hint), 2 bintang (<=3 percobaan), selain itu 1 bintang
  IF p_attempts <= 2 AND p_hints_used = 0 THEN
    v_new_stars := 3;
  ELSIF p_attempts <= 3 AND p_hints_used <= 1 THEN
    v_new_stars := 2;
  ELSE
    v_new_stars := 1;
  END IF;

  v_new_xp := v_base_xp + (v_new_stars * 15);

  SELECT COALESCE(stars, 0), COALESCE(xp_earned, 0)
  INTO v_prev_stars, v_prev_xp
  FROM public.user_level_progress
  WHERE user_id = v_uid AND level_id = p_level_id;

  v_delta_stars := GREATEST(0, v_new_stars - COALESCE(v_prev_stars, 0));
  v_delta_xp := GREATEST(0, v_new_xp - COALESCE(v_prev_xp, 0));

  INSERT INTO public.user_level_progress (
    user_id, level_id, status, stars, best_sql, attempts_count, hints_used, xp_earned, completed_at, updated_at
  ) VALUES (
    v_uid, p_level_id, 'completed', v_new_stars, p_sql, p_attempts, p_hints_used, v_new_xp, now(), now()
  )
  ON CONFLICT (user_id, level_id) DO UPDATE SET
    status = 'completed',
    stars = GREATEST(user_level_progress.stars, EXCLUDED.stars),
    best_sql = CASE WHEN EXCLUDED.stars >= user_level_progress.stars THEN EXCLUDED.best_sql ELSE user_level_progress.best_sql END,
    attempts_count = user_level_progress.attempts_count + 1,
    hints_used = LEAST(user_level_progress.hints_used, EXCLUDED.hints_used),
    xp_earned = GREATEST(user_level_progress.xp_earned, EXCLUDED.xp_earned),
    completed_at = COALESCE(user_level_progress.completed_at, now()),
    updated_at = now();

  -- Update streak harian
  SELECT last_played_date, current_streak, longest_streak
  INTO v_last_played, v_curr_streak, v_long_streak
  FROM public.profiles WHERE id = v_uid;

  IF v_last_played IS NULL OR v_last_played < v_today - 1 THEN
    v_curr_streak := 1;
  ELSIF v_last_played = v_today - 1 THEN
    v_curr_streak := v_curr_streak + 1;
  END IF;
  v_long_streak := GREATEST(COALESCE(v_long_streak, 0), COALESCE(v_curr_streak, 1));

  UPDATE public.profiles
  SET
    total_xp = total_xp + v_delta_xp,
    total_stars = total_stars + v_delta_stars,
    current_streak = v_curr_streak,
    longest_streak = v_long_streak,
    last_played_date = v_today
  WHERE id = v_uid;

  -- Cek badges dasar
  SELECT COUNT(*) INTO v_completed_count
  FROM public.user_level_progress WHERE user_id = v_uid AND status = 'completed';

  SELECT COUNT(*) INTO v_three_star_count
  FROM public.user_level_progress WHERE user_id = v_uid AND stars = 3;

  IF v_completed_count >= 1 THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_uid, 'first_query') ON CONFLICT DO NOTHING;
    v_unlocked_badges := array_append(v_unlocked_badges, 'first_query');
  END IF;

  IF v_three_star_count >= 5 THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_uid, 'perfect_3_stars') ON CONFLICT DO NOTHING;
    v_unlocked_badges := array_append(v_unlocked_badges, 'perfect_3_stars');
  END IF;

  IF v_curr_streak >= 3 THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_uid, 'streak_3_days') ON CONFLICT DO NOTHING;
    v_unlocked_badges := array_append(v_unlocked_badges, 'streak_3_days');
  END IF;

  IF v_completed_count >= 36 THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_uid, 'sql_champion') ON CONFLICT DO NOTHING;
    v_unlocked_badges := array_append(v_unlocked_badges, 'sql_champion');
  END IF;

  RETURN jsonb_build_object(
    'stars', v_new_stars,
    'xp_delta', v_delta_xp,
    'current_streak', v_curr_streak,
    'badges', v_unlocked_badges
  );
END;
$$;

-- RPC: Leaderboard publik yang aman (tanpa email/data privat)
CREATE OR REPLACE FUNCTION public.get_leaderboard(p_limit integer DEFAULT 50)
RETURNS TABLE (
  rank bigint,
  username text,
  avatar_id text,
  total_xp integer,
  total_stars integer,
  current_streak integer,
  is_current_user boolean
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ROW_NUMBER() OVER (ORDER BY p.total_xp DESC, p.total_stars DESC, p.created_at ASC) AS rank,
    p.username,
    p.avatar_id,
    p.total_xp,
    p.total_stars,
    p.current_streak,
    (p.id = auth.uid()) AS is_current_user
  FROM public.profiles p
  ORDER BY p.total_xp DESC, p.total_stars DESC, p.created_at ASC
  LIMIT GREATEST(1, LEAST(p_limit, 100));
$$;
