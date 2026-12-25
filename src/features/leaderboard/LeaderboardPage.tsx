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
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Papan Peringkat SQL Quest
          </div>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold text-indigo-950">
            Top Data Analyst Pemain
          </h1>
        </div>

        {(!isSupabaseConfigured || profile.isGuest) && (
          <span className="rounded-xl border-2 border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800">
            Mode Lokal (Rival Demo + Skor Kamu)
          </span>
        )}
      </div>

      {/* Top 3 Podium */}
      {!loading && top3.length >= 3 && (
        <section
          aria-label="Podium 3 Besar"
          className="clay-card mb-7 bg-gradient-to-b from-indigo-50 to-white px-4 pt-6 pb-5"
        >
          <div className="flex items-end justify-center gap-3 sm:gap-8">
            {[top3[1], top3[0], top3[2]].map((player) => {
              const isFirst = player.rank === 1;
              const pedestal = isFirst
                ? 'h-24 bg-amber-400 border-amber-600'
                : player.rank === 2
                  ? 'h-16 bg-slate-300 border-slate-500'
                  : 'h-12 bg-orange-300 border-orange-500';
              return (
                <div key={player.username} className="flex w-32 flex-col items-center sm:w-40">
                  <CharacterSprite
                    avatar={player.avatarId}
                    expression={isFirst ? 'happy' : 'selected'}
                    size={isFirst ? 86 : 74}
                  />
                  <div className="mt-1 truncate text-center font-display text-sm font-extrabold text-indigo-950">
                    {player.username}
                  </div>
                  <div className="mb-1.5 font-mono text-xs font-bold text-indigo-700">
                    {player.totalXp} XP
                  </div>
                  <div
                    className={`flex w-full items-center justify-center gap-1 rounded-t-2xl border-3 font-display text-xl font-extrabold text-slate-900 shadow-sm ${pedestal}`}
                  >
                    <Award className="h-4 w-4" aria-hidden="true" />#{player.rank}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Leaderboard Table */}
      <section className="clay-card overflow-hidden p-4 sm:p-5">
        {loading ? (
          <div className="py-10 text-center text-sm font-semibold text-indigo-700">
            Memuat papan peringkat...
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel peringkat seluruh pemain"
            className="overflow-x-auto"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-indigo-200 text-xs font-extrabold text-indigo-900 uppercase">
                  <th scope="col" className="px-3 py-2.5">Rank</th>
                  <th scope="col" className="px-3 py-2.5">Pemain</th>
                  <th scope="col" className="px-3 py-2.5">Pangkat</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Bintang</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Streak</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Total XP</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const rankInfo = getRankInfo(entry.totalXp);
                  return (
                    <tr
                      key={`${entry.rank}-${entry.username}`}
                      className={`border-b border-indigo-100 ${
                        entry.isCurrentUser ? 'bg-indigo-100/80 font-bold' : 'hover:bg-indigo-50/50'
                      }`}
                    >
                      <td className="px-3 py-3 font-display text-base font-extrabold text-indigo-950">
                        #{entry.rank}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <CharacterSprite avatar={entry.avatarId} size={36} />
                          <span className="font-bold text-indigo-950">{entry.username}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                          {rankInfo.title}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-bold text-amber-700">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                          {entry.totalStars}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-bold text-orange-700">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-600" aria-hidden="true" />
                          {entry.currentStreak}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-extrabold text-indigo-950">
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
