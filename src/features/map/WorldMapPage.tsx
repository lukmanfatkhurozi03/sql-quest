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
import { Magnetic } from '@/components/motion/MagneticButton';
import { VelocityTilt } from '@/components/motion/VelocityTilt';
import { useGameStore } from '@/store/gameStore';
import { sfx } from '@/lib/audio/sfx';

export function WorldMapPage() {
  const profile = useGameStore((s) => s.profile);
  const progress = useGameStore((s) => s.progress);
  const rank = getRankInfo(profile.totalXp);

  const completedCount = Object.values(progress).filter((p) => p.status === 'completed').length;
  const nextUnfinished = LEVELS.find((l) => progress[l.id]?.status !== 'completed') ?? LEVELS[0];

  const getChapterStyle = (theme: string) => {
    if (theme === 'cafe_shop') return { Icon: Coffee, bar: 'bg-[#ff9f1c] text-[#141414]' };
    if (theme === 'analyst_office') return { Icon: Briefcase, bar: 'bg-[#ff5e7e] text-[#141414]' };
    return { Icon: GraduationCap, bar: 'bg-[#b8f229] text-[#141414]' };
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Player Adventure Summary Header */}
      <section className="neo-card-accent mb-8 flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center">
        <div>
          <div className="neo-badge inline-flex items-center gap-1.5 bg-[#6d28d9] px-3 py-1 font-mono text-xs font-extrabold text-white uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#b8f229]" aria-hidden="true" />
            RANK: {rank.title}
          </div>
          <h1 className="mt-2.5 font-display text-3xl font-bold text-[var(--color-foreground)] uppercase">
            Peta Petualangan SQL
          </h1>
          <p className="mt-1 text-sm font-semibold text-[var(--color-muted-foreground)]">
            {completedCount}/{LEVELS.length} Misi Tuntas • Kumpulkan hingga {LEVELS.length * 3} Bintang
          </p>

          <div className="mt-3 max-w-md">
            <div className="mb-1 flex justify-between font-mono text-xs font-extrabold text-[var(--color-foreground)]">
              <span>{profile.totalXp} XP</span>
              <span>NEXT: {rank.nextXp} XP</span>
            </div>
            <div className="h-4 overflow-hidden rounded-sm border-2.5 border-[var(--color-border)] bg-[var(--color-panel)]">
              <div
                className="h-full border-r-2 border-[#141414] bg-[#b8f229] transition-all"
                style={{ width: `${Math.max(4, rank.progressPct)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="neo-panel flex items-center gap-4 px-4 py-2.5">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-mono text-xl font-black text-[var(--color-foreground)]">
                <Star className="h-5 w-5 fill-[#ff9f1c] text-[var(--color-border)]" aria-hidden="true" />
                {profile.totalStars}
              </div>
              <div className="font-mono text-[10px] font-bold text-[var(--color-muted-foreground)] uppercase">
                Bintang
              </div>
            </div>
            <div className="h-8 w-0.5 bg-[var(--color-border)]" />
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-mono text-xl font-black text-[var(--color-foreground)]">
                <Flame className="h-5 w-5 fill-[#ff5e7e] text-[var(--color-border)]" aria-hidden="true" />
                {profile.currentStreak}
              </div>
              <div className="font-mono text-[10px] font-bold text-[var(--color-muted-foreground)] uppercase">
                Streak
              </div>
            </div>
          </div>

          <Magnetic className="flex-1 sm:flex-none">
            <Link
              to={`/play/${nextUnfinished.slug}`}
              onClick={() => sfx.playClick()}
              className="neo-btn-accent inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-5 py-3 text-sm font-black uppercase sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Main Level {nextUnfinished.orderIndex}
            </Link>
          </Magnetic>
        </div>
      </section>

      {/* Chapter Sections */}
      <div className="space-y-7">
        {CHAPTERS.map((chapter) => {
          const chapterLevels = LEVELS.filter((l) => l.chapterId === chapter.id);
          const chapterCompleted = chapterLevels.filter(
            (l) => progress[l.id]?.status === 'completed',
          ).length;
          const chapterStars = chapterLevels.reduce(
            (acc, l) => acc + (progress[l.id]?.stars ?? 0),
            0,
          );
          const { Icon, bar } = getChapterStyle(chapter.theme);

          return (
            <section key={chapter.id} className="neo-card overflow-hidden">
              {/* Bold Colored Chapter Header Strip */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 border-b-3 border-[var(--color-border)] px-4 py-3.5 sm:px-6 ${bar}`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2.5 border-[#141414] bg-white text-[#141414] shadow-[3px_3px_0px_0px_#141414]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold uppercase sm:text-2xl">
                      {chapter.title}
                    </h2>
                    <p className="text-xs font-bold opacity-90 sm:text-sm">{chapter.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded border-2 border-[#141414] bg-white px-2.5 py-1 font-mono text-xs font-black text-[#141414]">
                    {chapterCompleted}/{chapterLevels.length} DONE
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border-2 border-[#141414] bg-[#141414] px-2.5 py-1 font-mono text-xs font-black text-[#b8f229]">
                    <Star className="h-3.5 w-3.5 fill-[#ff9f1c] text-[#ff9f1c]" aria-hidden="true" />
                    {chapterStars}/{chapterLevels.length * 3}
                  </span>
                </div>
              </div>

              {/* Level Nodes Grid — 4 columns on desktop fits 12 levels in 3 crisp rows */}
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
                {chapterLevels.map((lvl) => {
                  const prog = progress[lvl.id];
                  const isDone = prog?.status === 'completed';
                  const isCurrent = lvl.id === nextUnfinished.id;

                  return (
                    <VelocityTilt key={lvl.id} maxTilt={5.5} velocityBoost={0.18}>
                      <Link
                        to={`/play/${lvl.slug}`}
                        onClick={() => sfx.playClick()}
                        className={`group flex h-full flex-col justify-between rounded-md border-2.5 border-[var(--color-border)] p-4 transition-colors duration-100 ${
                          isDone
                            ? 'bg-[#e8fcd9] shadow-[4px_4px_0px_0px_var(--color-shadow)] dark:bg-[#193022]'
                            : isCurrent
                              ? 'bg-[#efe6ff] shadow-[5px_5px_0px_0px_#6d28d9] dark:bg-[#2a1f4d] dark:shadow-[5px_5px_0px_0px_#b8f229]'
                              : 'bg-[var(--color-card)] shadow-[4px_4px_0px_0px_var(--color-shadow)]'
                        }`}
                      >
                        <div>
                          <div className="mb-2.5 flex items-center justify-between">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded border-2 border-[var(--color-border)] font-mono text-sm font-black ${
                                isDone
                                  ? 'bg-[#b8f229] text-[#141414]'
                                  : isCurrent
                                    ? 'bg-[#6d28d9] text-white'
                                    : 'bg-[var(--color-panel)] text-[var(--color-foreground)]'
                              }`}
                            >
                              {lvl.orderIndex}
                            </span>

                            {isDone ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-[#b8f229]" aria-hidden="true" />
                            ) : isCurrent ? (
                              <span className="rounded border-2 border-[#141414] bg-[#ff5e7e] px-2 py-0.5 font-mono text-[10px] font-black text-[#141414] uppercase">
                                NEXT
                              </span>
                            ) : null}
                          </div>

                          <h3 className="font-display text-base font-bold leading-snug text-[var(--color-foreground)] uppercase">
                            {lvl.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {lvl.topics.slice(0, 2).map((t) => (
                              <span
                                key={t}
                                className="rounded border border-[var(--color-border)] bg-[var(--color-card)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--color-foreground)]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t-2 border-[var(--color-border)]/40 pt-2.5">
                          <div className="flex items-center gap-0.5" aria-label={`${prog?.stars ?? 0} bintang`}>
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-4 w-4 ${
                                  (prog?.stars ?? 0) >= s
                                    ? 'fill-[#ff9f1c] text-[#141414] dark:text-[#ff9f1c]'
                                    : 'fill-slate-200 text-slate-400 dark:fill-slate-700 dark:text-slate-600'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="font-mono text-[11px] font-black text-[#6d28d9] dark:text-[#b8f229]">
                            +{lvl.baseXp} XP
                          </span>
                        </div>
                      </Link>
                    </VelocityTilt>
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
