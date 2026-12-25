-- Fix 1: protect_profile_stats harus mengecek `current_user` (bukan `current_setting('role')`)
-- karena fungsi SECURITY DEFINER (`complete_level`) mengubah `current_user` ke `postgres`,
-- sedangkan `current_setting('role')` tetap bernilai `'authenticated'`.
CREATE OR REPLACE FUNCTION public.protect_profile_stats()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    NEW.total_xp := OLD.total_xp;
    NEW.total_stars := OLD.total_stars;
    NEW.current_streak := OLD.current_streak;
    NEW.longest_streak := OLD.longest_streak;
    NEW.last_played_date := OLD.last_played_date;
  END IF;
  RETURN NEW;
END;
$$;

-- Fix 2: complete_level menghitung ulang total_xp & total_stars langsung dari user_level_progress
-- agar selalu akurat 100% dan otomatis sinkron.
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
  v_prev_xp integer := 0;
  v_delta_xp integer := 0;
  v_total_xp integer := 0;
  v_total_stars integer := 0;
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

  IF p_attempts <= 2 AND p_hints_used = 0 THEN
    v_new_stars := 3;
  ELSIF p_attempts <= 3 AND p_hints_used <= 1 THEN
    v_new_stars := 2;
  ELSE
    v_new_stars := 1;
  END IF;

  v_new_xp := v_base_xp + (v_new_stars * 15);

  SELECT COALESCE(xp_earned, 0)
  INTO v_prev_xp
  FROM public.user_level_progress
  WHERE user_id = v_uid AND level_id = p_level_id;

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

  -- Hitung ulang total bintang & XP dari seluruh progres user
  SELECT COALESCE(SUM(stars), 0), COALESCE(SUM(xp_earned), 0)
  INTO v_total_stars, v_total_xp
  FROM public.user_level_progress
  WHERE user_id = v_uid AND status = 'completed';

  -- Update streak harian
  SELECT last_played_date, current_streak, longest_streak
  INTO v_last_played, v_curr_streak, v_long_streak
  FROM public.profiles WHERE id = v_uid;

  IF v_last_played IS NULL OR v_last_played < v_today - 1 THEN
    v_curr_streak := 1;
  ELSIF v_last_played = v_today - 1 THEN
    v_curr_streak := COALESCE(v_curr_streak, 0) + 1;
  ELSIF COALESCE(v_curr_streak, 0) = 0 THEN
    v_curr_streak := 1;
  END IF;
  v_long_streak := GREATEST(COALESCE(v_long_streak, 0), COALESCE(v_curr_streak, 1));

  UPDATE public.profiles
  SET
    total_xp = v_total_xp,
    total_stars = v_total_stars,
    current_streak = v_curr_streak,
    longest_streak = v_long_streak,
    last_played_date = v_today
  WHERE id = v_uid;

  -- Cek badges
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
    'total_xp', v_total_xp,
    'total_stars', v_total_stars,
    'current_streak', v_curr_streak,
    'badges', v_unlocked_badges
  );
END;
$$;

-- Fix 3: Izinkan pengunjung anon (belum login) juga membaca leaderboard asli Supabase
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_level(text, text, integer, integer) TO authenticated;

-- Fix 4: Backfill langsung total_xp & total_stars bagi pemain yang sudah menyelesaikan level sebelumnya
UPDATE public.profiles p
SET
  total_stars = COALESCE(agg.sum_stars, 0),
  total_xp = COALESCE(agg.sum_xp, 0),
  current_streak = CASE WHEN COALESCE(agg.cnt, 0) > 0 AND p.current_streak = 0 THEN 1 ELSE p.current_streak END,
  longest_streak = CASE WHEN COALESCE(agg.cnt, 0) > 0 AND p.longest_streak = 0 THEN 1 ELSE p.longest_streak END
FROM (
  SELECT
    user_id,
    COUNT(*) AS cnt,
    SUM(stars) AS sum_stars,
    SUM(xp_earned) AS sum_xp
  FROM public.user_level_progress
  WHERE status = 'completed'
  GROUP BY user_id
) agg
WHERE p.id = agg.user_id;
