import { create } from 'zustand';
import { LEVELS } from '@/data/curriculum';
import { sfx } from '@/lib/audio/sfx';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import type { LeaderboardEntry, LevelProgress, PlayerProfile } from '@/types/game';

const GUEST_STORAGE_KEY = 'sql_quest_guest_state_v1';
const JOBS_STORAGE_KEY = 'sql_quest_jobs_progress_v1';

function loadJobsProgress(): Record<string, LevelProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(JOBS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LevelProgress>) : {};
  } catch {
    return {};
  }
}

function saveJobsProgress(data: Record<string, LevelProgress>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(data));
}

interface GuestPersistedState {
  profile: PlayerProfile;
  progress: Record<string, LevelProgress>;
  unlockedBadges: string[];
}

function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function createDefaultGuestState(): GuestPersistedState {
  return {
    profile: {
      id: 'guest-local',
      username: 'AnalisTamu',
      avatarId: 'boy_glasses',
      totalXp: 0,
      totalStars: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastPlayedDate: null,
      isGuest: true,
    },
    progress: {},
    unlockedBadges: [],
  };
}

function loadGuestState(): GuestPersistedState {
  if (typeof window === 'undefined') return createDefaultGuestState();
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createDefaultGuestState();
    const parsed = JSON.parse(raw) as GuestPersistedState;
    return {
      profile: { ...createDefaultGuestState().profile, ...parsed.profile, isGuest: true },
      progress: parsed.progress ?? {},
      unlockedBadges: parsed.unlockedBadges ?? [],
    };
  } catch {
    return createDefaultGuestState();
  }
}

function saveGuestState(state: GuestPersistedState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
}

function evaluateBadges(
  progress: Record<string, LevelProgress>,
  currentStreak: number,
): string[] {
  const badges: string[] = [];
  const completedIds = new Set(
    Object.values(progress)
      .filter((p) => p.status === 'completed')
      .map((p) => p.levelId),
  );
  const threeStarCount = Object.values(progress).filter((p) => p.stars === 3).length;

  if (completedIds.size >= 1) badges.push('first_query');

  const ch1Ids = LEVELS.filter((l) => l.chapterId === 'ch-1').map((l) => l.id);
  if (ch1Ids.every((id) => completedIds.has(id))) badges.push('classroom_master');

  const ch2Ids = LEVELS.filter((l) => l.chapterId === 'ch-2').map((l) => l.id);
  if (ch2Ids.every((id) => completedIds.has(id))) badges.push('cafe_master');

  const ch3Ids = LEVELS.filter((l) => l.chapterId === 'ch-3').map((l) => l.id);
  if (ch3Ids.every((id) => completedIds.has(id))) badges.push('analyst_master');

  if (threeStarCount >= 5) badges.push('perfect_3_stars');
  if (currentStreak >= 3) badges.push('streak_3_days');
  if (completedIds.size >= LEVELS.length) badges.push('sql_champion');

  return badges;
}

interface GameStoreState {
  profile: PlayerProfile;
  progress: Record<string, LevelProgress>;
  jobProgress: Record<string, LevelProgress>;
  unlockedBadges: string[];
  muted: boolean;
  authLoading: boolean;
  initAuth: () => Promise<void>;
  toggleMute: () => void;
  updateLocalProfile: (patch: { username?: string; avatarId?: string }) => Promise<void>;
  recordLevelCompletion: (params: {
    levelId: string;
    sql: string;
    stars: number;
    baseXp: number;
    attempts: number;
    hintsUsed: number;
  }) => Promise<{ xpDelta: number; newlyUnlockedBadges: string[] }>;
  recordJobTicketCompletion: (params: {
    ticketId: string;
    sql: string;
    stars: number;
    xpReward: number;
    attempts: number;
    hintsUsed: number;
  }) => Promise<{ xpDelta: number; newlyUnlockedBadges: string[] }>;
  signOut: () => Promise<void>;
  fetchLeaderboard: () => Promise<LeaderboardEntry[]>;
}

const initialGuest = loadGuestState();
const initialJobs = loadJobsProgress();

export const useGameStore = create<GameStoreState>((set, get) => ({
  profile: initialGuest.profile,
  progress: initialGuest.progress,
  jobProgress: initialJobs,
  unlockedBadges: initialGuest.unlockedBadges,
  muted: sfx.isMuted(),
  authLoading: isSupabaseConfigured,

  toggleMute: () => {
    const next = !get().muted;
    sfx.setMuted(next);
    set({ muted: next });
  },

  initAuth: async () => {
    if (!supabase) {
      set({ authLoading: false });
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        const guest = loadGuestState();
        set({
          profile: guest.profile,
          progress: guest.progress,
          unlockedBadges: guest.unlockedBadges,
          authLoading: false,
        });
        return;
      }

      const uid = session.user.id;
      const [{ data: prof }, { data: progRows }, { data: badgeRows }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
        supabase.from('user_level_progress').select('*').eq('user_id', uid),
        supabase.from('user_badges').select('badge_id').eq('user_id', uid),
      ]);

      const progressMap: Record<string, LevelProgress> = {};
      for (const row of progRows ?? []) {
        progressMap[row.level_id] = {
          levelId: row.level_id,
          status: row.status,
          stars: row.stars,
          bestSql: row.best_sql ?? '',
          attemptsCount: row.attempts_count,
          hintsUsed: row.hints_used,
          xpEarned: row.xp_earned,
          completedAt: row.completed_at ?? undefined,
        };
      }

      set({
        profile: {
          id: uid,
          username: prof?.username ?? session.user.email?.split('@')[0] ?? 'Analis',
          avatarId: prof?.avatar_id ?? 'boy_glasses',
          totalXp: prof?.total_xp ?? 0,
          totalStars: prof?.total_stars ?? 0,
          currentStreak: prof?.current_streak ?? 0,
          longestStreak: prof?.longest_streak ?? 0,
          lastPlayedDate: prof?.last_played_date ?? null,
          isGuest: false,
        },
        progress: progressMap,
        unlockedBadges: (badgeRows ?? []).map((b) => b.badge_id),
        authLoading: false,
      });
    } catch {
      set({ authLoading: false });
    }
  },

  updateLocalProfile: async (patch) => {
    const state = get();
    const updatedProfile: PlayerProfile = {
      ...state.profile,
      ...(patch.username ? { username: patch.username.trim() } : {}),
      ...(patch.avatarId ? { avatarId: patch.avatarId } : {}),
    };
    set({ profile: updatedProfile });

    if (updatedProfile.isGuest) {
      saveGuestState({
        profile: updatedProfile,
        progress: state.progress,
        unlockedBadges: state.unlockedBadges,
      });
    } else if (supabase) {
      await supabase
        .from('profiles')
        .update({
          username: updatedProfile.username,
          avatar_id: updatedProfile.avatarId,
        })
        .eq('id', updatedProfile.id);
    }
  },

  recordLevelCompletion: async ({ levelId, sql, stars, baseXp, attempts, hintsUsed }) => {
    const state = get();
    const prev = state.progress[levelId];
    const newXpForLevel = baseXp + stars * 15;
    const prevStars = prev?.stars ?? 0;
    const prevXp = prev?.xpEarned ?? 0;
    const deltaStars = Math.max(0, stars - prevStars);
    const deltaXp = Math.max(0, newXpForLevel - prevXp);

    const today = getTodayStr();
    const lastDate = state.profile.lastPlayedDate;
    let nextStreak = state.profile.currentStreak;
    if (!lastDate) {
      nextStreak = 1;
    } else if (lastDate !== today) {
      const diffDays = Math.round(
        (new Date(today).getTime() - new Date(lastDate).getTime()) / (1000 * 60 * 60 * 24),
      );
      nextStreak = diffDays === 1 ? nextStreak + 1 : 1;
    }
    const longestStreak = Math.max(state.profile.longestStreak, nextStreak);

    const updatedProgress: Record<string, LevelProgress> = {
      ...state.progress,
      [levelId]: {
        levelId,
        status: 'completed',
        stars: Math.max(prevStars, stars),
        bestSql: stars >= prevStars ? sql : (prev?.bestSql ?? sql),
        attemptsCount: (prev?.attemptsCount ?? 0) + attempts,
        hintsUsed: prev ? Math.min(prev.hintsUsed, hintsUsed) : hintsUsed,
        xpEarned: Math.max(prevXp, newXpForLevel),
        completedAt: prev?.completedAt ?? new Date().toISOString(),
      },
    };

    const nextBadges = evaluateBadges(updatedProgress, nextStreak);
    const newlyUnlockedBadges = nextBadges.filter((b) => !state.unlockedBadges.includes(b));

    const updatedProfile: PlayerProfile = {
      ...state.profile,
      totalXp: state.profile.totalXp + deltaXp,
      totalStars: state.profile.totalStars + deltaStars,
      currentStreak: nextStreak,
      longestStreak,
      lastPlayedDate: today,
    };

    set({
      profile: updatedProfile,
      progress: updatedProgress,
      unlockedBadges: nextBadges,
    });

    if (updatedProfile.isGuest) {
      saveGuestState({
        profile: updatedProfile,
        progress: updatedProgress,
        unlockedBadges: nextBadges,
      });
    } else if (supabase) {
      const { data: rpcData } = await supabase.rpc('complete_level', {
        p_level_id: levelId,
        p_sql: sql,
        p_attempts: attempts,
        p_hints_used: hintsUsed,
      });
      await supabase.from('submissions').insert({
        user_id: updatedProfile.id,
        level_id: levelId,
        submitted_sql: sql,
        is_correct: true,
        feedback_type: 'correct',
      });
      if (rpcData && typeof rpcData === 'object') {
        const res = rpcData as Record<string, unknown>;
        if (typeof res.total_xp === 'number' && typeof res.total_stars === 'number') {
          set((s) => ({
            profile: {
              ...s.profile,
              totalXp: Number(res.total_xp),
              totalStars: Number(res.total_stars),
              currentStreak:
                typeof res.current_streak === 'number'
                  ? Number(res.current_streak)
                  : s.profile.currentStreak,
            },
          }));
        }
      }
    }

    return { xpDelta: deltaXp, newlyUnlockedBadges };
  },

  recordJobTicketCompletion: async ({ ticketId, sql, stars, xpReward, attempts, hintsUsed }) => {
    // Mode Proyek independen dari Leaderboard & Supabase: simpan progres kontrak secara lokal di browser
    const state = get();
    const prev = state.jobProgress[ticketId];
    const updatedJobs: Record<string, LevelProgress> = {
      ...state.jobProgress,
      [ticketId]: {
        levelId: ticketId,
        status: 'completed',
        stars: Math.max(prev?.stars ?? 0, stars),
        bestSql: sql,
        attemptsCount: (prev?.attemptsCount ?? 0) + attempts,
        hintsUsed: prev ? Math.min(prev.hintsUsed, hintsUsed) : hintsUsed,
        xpEarned: xpReward,
        completedAt: prev?.completedAt ?? new Date().toISOString(),
      },
    };
    saveJobsProgress(updatedJobs);
    set({ jobProgress: updatedJobs });
    return { xpDelta: 0, newlyUnlockedBadges: [] };
  },

  signOut: async () => {
    const guest = createDefaultGuestState();
    saveGuestState(guest);
    set({
      profile: guest.profile,
      progress: guest.progress,
      unlockedBadges: guest.unlockedBadges,
    });
    if (supabase) {
      await supabase.auth.signOut();
    }
  },

  fetchLeaderboard: async () => {
    const state = get();
    // Jika Supabase aktif, selalu tampilkan data pemain asli dari Supabase (baik login maupun guest)
    if (supabase) {
      const { data, error } = await supabase.rpc('get_leaderboard', { p_limit: 50 });
      if (!error && Array.isArray(data)) {
        return data.map((row: Record<string, unknown>) => ({
          rank: Number(row.rank),
          username: String(row.username),
          avatarId: String(row.avatar_id),
          totalXp: Number(row.total_xp),
          totalStars: Number(row.total_stars),
          currentStreak: Number(row.current_streak),
          isCurrentUser: !state.profile.isGuest && Boolean(row.is_current_user),
        }));
      }
    }

    // Fallback offline murni jika tidak terhubung Supabase
    return [
      {
        rank: 1,
        username: `${state.profile.username} (Kamu)`,
        avatarId: state.profile.avatarId,
        totalXp: state.profile.totalXp,
        totalStars: state.profile.totalStars,
        currentStreak: state.profile.currentStreak,
        isCurrentUser: true,
      },
    ];
  },
}));
