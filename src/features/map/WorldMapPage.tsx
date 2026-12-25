import { Link } from 'react-router';
import {
  Briefcase,
  CheckCircle2,
  Coffee,
  Flame,
  GraduationCap,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { CHAPTERS, LEVELS, getRankInfo } from '@/data/curriculum';
import { useGameStore } from '@/store/gameStore';
import { sfx } from '@/lib/audio/sfx';

export function WorldMapPage() {
  const profile = useGameStore((s) => s.profile);
  const progress = useGameStore((s) => s.progress);
  const rank = getRankInfo(profile.totalXp);

  const completedCount = Object.values(progress).filter((p) => p.status === 'completed').length;
  const nextUnfinished = LEVELS.find((l) => progress[l.id]?.status !== 'completed') ?? LEVELS[0];

  const getChapterIcon = (theme: string) => {
    if (theme === 'cafe_shop') return Coffee;
    if (theme === 'analyst_office') return Briefcase;
    return GraduationCap;
  };

  const getChapterAccent = (theme: string) => {
    if (theme === 'cafe_shop') return 'from-amber-500 to-orange-500 border-amber-700';
    if (theme === 'analyst_office') return 'from-emerald-500 to-teal-600 border-emerald-700';
    return 'from-indigo-500 to-indigo-600 border-indigo-800';
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      {/* Player Adventure Summary Header */}
      <section className="clay-card mb-7 flex flex-col justify-between gap-5 p-4 sm:p-5 md:flex-row md:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Pangkat: {rank.title}
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--color-foreground)] sm:text-3xl">
            Peta Petualangan SQL Quest
          </h1>
          <p className="mt-1 text-sm font-medium text-[var(--color-muted-foreground)]">
            {completedCount} dari {LEVELS.length} misi selesai • Kumpulkan hingga {LEVELS.length * 3} bintang!
          </p>

          <div className="mt-3 max-w-md">
            <div className="mb-1 flex justify-between text-xs font-bold text-[var(--color-foreground)]">
              <span>{profile.totalXp} XP</span>
              <span>Target berikutnya: {rank.nextXp} XP</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full border-2 border-[var(--color-border)] bg-[var(--color-muted)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-orange-500 transition-all"
                style={{ width: `${rank.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-2.5">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-extrabold text-amber-600 dark:text-amber-400">
                <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
                {profile.totalStars}
              </div>
              <div className="text-[11px] font-bold text-[var(--color-muted-foreground)]">Bintang</div>
            </div>
            <div className="h-8 w-px bg-[var(--color-border)]" />
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-extrabold text-orange-600 dark:text-orange-400">
                <Flame className="h-5 w-5 fill-orange-400 text-orange-600" aria-hidden="true" />
                {profile.currentStreak}
              </div>
              <div className="text-[11px] font-bold text-[var(--color-muted-foreground)]">Streak</div>
            </div>
          </div>

          <Link
            to={`/play/${nextUnfinished.slug}`}
            onClick={() => sfx.playClick()}
            className="clay-btn-accent inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-extrabold sm:flex-none"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Lanjut Level {nextUnfinished.orderIndex}
          </Link>
        </div>
      </section>

      {/* Chapter Sections */}
      <div className="space-y-6 sm:space-y-8">
        {CHAPTERS.map((chapter) => {
          const chapterLevels = LEVELS.filter((l) => l.chapterId === chapter.id);
          const chapterCompleted = chapterLevels.filter(
            (l) => progress[l.id]?.status === 'completed',
          ).length;
          const chapterStars = chapterLevels.reduce(
            (acc, l) => acc + (progress[l.id]?.stars ?? 0),
            0,
          );
          const Icon = getChapterIcon(chapter.theme);
          const accent = getChapterAccent(chapter.theme);

          return (
            <section key={chapter.id} className="clay-card overflow-hidden p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--color-border)] pb-4 sm:mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2.5 bg-gradient-to-b text-white shadow-md sm:h-13 sm:w-13 ${accent}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-[var(--color-foreground)] sm:text-2xl">
                      {chapter.title}
                    </h2>
                    <p className="text-xs font-medium text-[var(--color-muted-foreground)] sm:text-sm">
                      {chapter.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 text-xs font-extrabold text-[var(--color-foreground)]">
                    {chapterCompleted}/{chapterLevels.length} Selesai
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border-2 border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {chapterStars}/{chapterLevels.length * 3}
                  </span>
                </div>
              </div>

              {/* Level Nodes Grid */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                {chapterLevels.map((lvl) => {
                  const prog = progress[lvl.id];
                  const isDone = prog?.status === 'completed';
                  const isCurrent = lvl.id === nextUnfinished.id;

                  return (
                    <Link
                      key={lvl.id}
                      to={`/play/${lvl.slug}`}
                      onClick={() => sfx.playClick()}
                      className={`group flex flex-col justify-between rounded-2xl border-3 p-4 transition-all hover:-translate-y-1 ${
                        isDone
                          ? 'border-emerald-300 bg-emerald-50/70 hover:border-emerald-400 dark:border-emerald-700 dark:bg-emerald-950/40'
                          : isCurrent
                            ? 'border-indigo-500 bg-indigo-50/90 shadow-md ring-2 ring-indigo-300/60 dark:bg-indigo-950/70 dark:ring-indigo-500/40'
                            : 'border-[var(--color-border)] bg-[var(--color-panel)] hover:border-indigo-400'
                      }`}
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <span
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl font-display text-sm font-extrabold ${
                              isDone
                                ? 'bg-emerald-600 text-white'
                                : isCurrent
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-[var(--color-muted)] text-[var(--color-foreground)]'
                            }`}
                          >
                            {lvl.orderIndex}
                          </span>

                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                          ) : isCurrent ? (
                            <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                              Aktif
                            </span>
                          ) : null}
                        </div>

                        <h3 className="font-display text-base font-extrabold leading-snug text-[var(--color-foreground)] group-hover:text-indigo-600 dark:group-hover:text-indigo-300">
                          {lvl.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {lvl.topics.slice(0, 2).map((t) => (
                            <span
                              key={t}
                              className="rounded-md bg-[var(--color-card)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700 shadow-2xs dark:text-indigo-300"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)]/70 pt-2.5">
                        <div className="flex items-center gap-0.5" aria-label={`${prog?.stars ?? 0} bintang`}>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-4 w-4 ${
                                (prog?.stars ?? 0) >= s
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                          +{lvl.baseXp} XP
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
