import { useEffect, useState } from 'react';
import { Award, Flame, Star, Trophy } from 'lucide-react';
import { getRankInfo } from '@/data/curriculum';
import { CharacterSprite } from '@/features/game/stage/CharacterSprite';
import { VelocityTilt } from '@/components/motion/VelocityTilt';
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
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-3 border-[var(--color-border)] pb-4">
        <div>
          <div className="neo-badge inline-flex items-center gap-1.5 bg-[#ff9f1c] px-3 py-1 font-mono text-xs font-black text-[#141414] uppercase">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            HALL OF FAME
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-[var(--color-foreground)] uppercase">
            Papan Peringkat Pemain
          </h1>
        </div>

        {(!isSupabaseConfigured || profile.isGuest) && (
          <span className="neo-badge bg-[var(--color-card)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--color-foreground)]">
            MODE LOKAL (RIVAL DEMO + SKOR KAMU)
          </span>
        )}
      </div>

      {/* Top 3 Brutalist Podium */}
      {!loading && top3.length >= 3 && (
        <section
          aria-label="Podium 3 Besar"
          className="neo-card mb-7 bg-[var(--color-panel)] px-3 pt-6 pb-5 sm:px-6"
        >
          <div className="flex items-end justify-center gap-2.5 sm:gap-8">
            {[top3[1], top3[0], top3[2]].map((player) => {
              const isFirst = player.rank === 1;
              const pedestal = isFirst
                ? 'h-24 bg-[#b8f229] text-[#141414]'
                : player.rank === 2
                  ? 'h-16 bg-[#ff5e7e] text-[#141414]'
                  : 'h-12 bg-[#ff9f1c] text-[#141414]';
              return (
                <VelocityTilt key={player.username} maxTilt={6} velocityBoost={0.18} className="w-28 sm:w-40">
                  <div className="flex flex-col items-center">
                    <CharacterSprite
                      avatar={player.avatarId}
                      expression={isFirst ? 'happy' : 'selected'}
                      size={isFirst ? 78 : 66}
                    />
                    <div className="mt-1 max-w-full truncate text-center font-display text-xs font-bold text-[var(--color-foreground)] uppercase sm:text-sm">
                      {player.username}
                    </div>
                    <div className="mb-2 rounded border-2 border-[var(--color-border)] bg-[var(--color-card)] px-2 py-0.5 font-mono text-[11px] font-black text-[var(--color-foreground)]">
                      {player.totalXp} XP
                    </div>
                    <div
                      className={`flex w-full items-center justify-center gap-1 rounded-t-md border-3 border-[var(--color-border)] font-display text-lg font-black shadow-[4px_4px_0px_0px_var(--color-shadow)] sm:text-2xl ${pedestal}`}
                    >
                      <Award className="h-4 w-4" aria-hidden="true" />#{player.rank}
                    </div>
                  </div>
                </VelocityTilt>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Leaderboard Table */}
      <section className="neo-card overflow-hidden">
        {loading ? (
          <div className="py-10 text-center font-mono text-sm font-bold text-[var(--color-foreground)]">
            MEMUAT PERINGKAT...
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
                <tr className="border-b-3 border-[var(--color-border)] bg-[#141414] font-mono text-[11px] font-black text-[#f6f2e6] uppercase">
                  <th scope="col" className="px-3 py-3">Rank</th>
                  <th scope="col" className="px-3 py-3">Pemain</th>
                  <th scope="col" className="hidden px-3 py-3 sm:table-cell">Pangkat</th>
                  <th scope="col" className="px-3 py-3 text-right">Bintang</th>
                  <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell">Streak</th>
                  <th scope="col" className="px-3 py-3 text-right">Total XP</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const rankInfo = getRankInfo(entry.totalXp);
                  return (
                    <tr
                      key={`${entry.rank}-${entry.username}`}
                      className={`border-b-2 border-[var(--color-border)]/40 ${
                        entry.isCurrentUser
                          ? 'bg-[#b8f229]/35 font-extrabold dark:bg-[#b8f229]/20'
                          : 'hover:bg-[var(--color-panel)]'
                      }`}
                    >
                      <td className="px-3 py-3 font-mono text-sm font-black text-[var(--color-foreground)] sm:text-base">
                        #{entry.rank}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <CharacterSprite avatar={entry.avatarId} size={34} />
                          <span className="truncate font-extrabold text-[var(--color-foreground)]">
                            {entry.username}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-3 py-3 sm:table-cell">
                        <span className="rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-foreground)]">
                          {rankInfo.title}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-black text-[var(--color-foreground)]">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Star className="h-3.5 w-3.5 fill-[#ff9f1c] text-[var(--color-border)]" aria-hidden="true" />
                          {entry.totalStars}
                        </span>
                      </td>
                      <td className="hidden px-3 py-3 text-right font-mono font-black text-[var(--color-foreground)] sm:table-cell">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Flame className="h-3.5 w-3.5 fill-[#ff5e7e] text-[var(--color-border)]" aria-hidden="true" />
                          {entry.currentStreak}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-black text-[#6d28d9] dark:text-[#b8f229]">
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
