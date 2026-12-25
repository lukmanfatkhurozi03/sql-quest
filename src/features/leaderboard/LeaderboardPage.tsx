import { useEffect, useState } from 'react';
import { Award, Flame, Star, Trophy } from 'lucide-react';
import { getRankInfo } from '@/data/curriculum';
import { CharacterSprite } from '@/features/game/stage/CharacterSprite';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { useGameStore } from '@/store/gameStore';
import type { LeaderboardEntry } from '@/types/game';

export function LeaderboardPage() {
  const fetchLeaderboard = useGameStore((s) => s.fetchLeaderboard);
  const profile = useGameStore((s) => s.profile);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchLeaderboard()
      .then((rows) => {
        if (active) setEntries(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchLeaderboard, profile.totalXp, profile.totalStars]);

  const top3 = entries.slice(0, 3);

  return (
    <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Papan Peringkat SQL Quest
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[var(--color-foreground)] sm:text-3xl">
            Top Data Analyst Pemain
          </h1>
        </div>

        {(!isSupabaseConfigured || profile.isGuest) && (
          <span className="rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-card)] px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-200">
            Mode Lokal (Rival Demo + Skor Kamu)
          </span>
        )}
      </div>

      {/* Top 3 Podium */}
      {!loading && top3.length >= 3 && (
        <section
          aria-label="Podium 3 Besar"
          className="clay-card mb-6 bg-gradient-to-b from-indigo-50 to-white px-3 pt-5 pb-4 sm:mb-7 sm:px-4 sm:pt-6 sm:pb-5 dark:from-indigo-950/70 dark:to-slate-900"
        >
          <div className="flex items-end justify-center gap-2 sm:gap-8">
            {[top3[1], top3[0], top3[2]].map((player) => {
              const isFirst = player.rank === 1;
              const pedestal = isFirst
                ? 'h-20 sm:h-24 bg-amber-400 border-amber-600'
                : player.rank === 2
                  ? 'h-14 sm:h-16 bg-slate-300 border-slate-500'
                  : 'h-10 sm:h-12 bg-orange-300 border-orange-500';
              return (
                <div key={player.username} className="flex w-26 flex-col items-center sm:w-40">
                  <CharacterSprite
                    avatar={player.avatarId}
                    expression={isFirst ? 'happy' : 'selected'}
                    size={isFirst ? 76 : 64}
                  />
                  <div className="mt-1 max-w-full truncate text-center font-display text-xs font-extrabold text-[var(--color-foreground)] sm:text-sm">
                    {player.username}
                  </div>
                  <div className="mb-1.5 font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300 sm:text-xs">
                    {player.totalXp} XP
                  </div>
                  <div
                    className={`flex w-full items-center justify-center gap-1 rounded-t-2xl border-3 font-display text-base font-extrabold text-slate-900 shadow-sm sm:text-xl ${pedestal}`}
                  >
                    <Award className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />#{player.rank}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Leaderboard Table */}
      <section className="clay-card overflow-hidden p-3.5 sm:p-5">
        {loading ? (
          <div className="py-10 text-center text-sm font-semibold text-indigo-600 dark:text-indigo-300">
            Memuat papan peringkat...
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel peringkat seluruh pemain"
            className="overflow-x-auto"
          >
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-[var(--color-border)] text-[11px] font-extrabold text-[var(--color-muted-foreground)] uppercase">
                  <th scope="col" className="px-2.5 py-2.5 sm:px-3">Rank</th>
                  <th scope="col" className="px-2.5 py-2.5 sm:px-3">Pemain</th>
                  <th scope="col" className="hidden px-3 py-2.5 sm:table-cell">Pangkat</th>
                  <th scope="col" className="px-2.5 py-2.5 text-right sm:px-3">Bintang</th>
                  <th scope="col" className="hidden px-3 py-2.5 text-right sm:table-cell">Streak</th>
                  <th scope="col" className="px-2.5 py-2.5 text-right sm:px-3">Total XP</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const rankInfo = getRankInfo(entry.totalXp);
                  return (
                    <tr
                      key={`${entry.rank}-${entry.username}`}
                      className={`border-b border-[var(--color-border)]/60 ${
                        entry.isCurrentUser
                          ? 'bg-indigo-100/80 font-bold dark:bg-indigo-900/50'
                          : 'hover:bg-[var(--color-panel)]'
                      }`}
                    >
                      <td className="px-2.5 py-3 font-display text-sm font-extrabold text-[var(--color-foreground)] sm:px-3 sm:text-base">
                        #{entry.rank}
                      </td>
                      <td className="px-2.5 py-3 sm:px-3">
                        <div className="flex items-center gap-2">
                          <CharacterSprite avatar={entry.avatarId} size={34} />
                          <span className="truncate font-bold text-[var(--color-foreground)]">
                            {entry.username}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-3 py-3 sm:table-cell">
                        <span className="rounded-lg bg-[var(--color-muted)] px-2.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-200">
                          {rankInfo.title}
                        </span>
                      </td>
                      <td className="px-2.5 py-3 text-right font-mono font-bold text-amber-600 dark:text-amber-400 sm:px-3">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                          {entry.totalStars}
                        </span>
                      </td>
                      <td className="hidden px-3 py-3 text-right font-mono font-bold text-orange-600 dark:text-orange-400 sm:table-cell">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-600" aria-hidden="true" />
                          {entry.currentStreak}
                        </span>
                      </td>
                      <td className="px-2.5 py-3 text-right font-mono font-extrabold text-[var(--color-foreground)] sm:px-3">
                        {entry.totalXp} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
