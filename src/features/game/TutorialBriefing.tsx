import { ArrowRight, BookOpen, CheckCircle2, Code2, Lightbulb, Sparkles } from 'lucide-react';
import type { Chapter, GameLevel, LevelTutorial } from '@/types/game';
import { CharacterSprite } from './stage/CharacterSprite';

interface TutorialBriefingProps {
  chapter: Chapter;
  level: GameLevel;
  tutorial: LevelTutorial;
  onEnterRoom: () => void;
}

export function TutorialBriefing({
  chapter,
  level,
  tutorial,
  onEnterRoom,
}: TutorialBriefingProps) {
  return (
    <section
      aria-labelledby="tutorial-briefing-title"
      className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-8"
    >
      <div className="clay-card overflow-hidden p-5 sm:p-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-3.5">
            <div className="shrink-0 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] p-1.5">
              <CharacterSprite avatar={level.sceneConfig.npc.avatar} expression="selected" size={62} />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-extrabold text-indigo-800 dark:bg-indigo-950/90 dark:text-indigo-200">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Tutorial Sebelum Masuk Ruangan • {tutorial.conceptTag}
              </div>
              <h1
                id="tutorial-briefing-title"
                className="mt-1.5 font-display text-2xl font-extrabold text-[var(--color-foreground)] sm:text-3xl"
              >
                {tutorial.title}
              </h1>
              <p className="text-xs font-semibold text-[var(--color-muted-foreground)]">
                {chapter.title} • Persiapan untuk Level {level.orderIndex}: {level.title}
              </p>
            </div>
          </div>
        </div>

        {/* Intro explanation */}
        <p className="mt-4 text-sm font-medium leading-relaxed text-[var(--color-foreground)] sm:text-base">
          {tutorial.intro}
        </p>

        {/* Different Case Example Box */}
        <div className="clay-panel mt-5 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 text-xs font-extrabold tracking-wide text-indigo-700 uppercase dark:text-indigo-300">
            <Sparkles className="h-4 w-4 text-orange-500" aria-hidden="true" />
            <span>{tutorial.caseTitle}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Mini Input Table */}
            <div className="md:col-span-5">
              <div className="mb-1.5 text-xs font-bold text-[var(--color-muted-foreground)]">
                1. {tutorial.inputTable.title}
              </div>
              <div className="overflow-x-auto rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-card)]">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-[var(--color-muted)] text-[var(--color-foreground)]">
                    <tr>
                      {tutorial.inputTable.columns.map((col) => (
                        <th key={col} scope="col" className="px-2.5 py-1.5 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tutorial.inputTable.rows.map((row, idx) => (
                      <tr key={idx} className="border-t border-[var(--color-border)]">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-2.5 py-1.5 text-[var(--color-foreground)]">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Example SQL Code */}
            <div className="md:col-span-4">
              <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[var(--color-muted-foreground)]">
                <Code2 className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                2. Contoh Query SQL
              </div>
              <pre className="h-[calc(100%-22px)] overflow-x-auto rounded-xl border-2 border-indigo-900 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-emerald-300">
                <code>{tutorial.exampleSql}</code>
              </pre>
            </div>

            {/* Mini Output Table */}
            <div className="md:col-span-3">
              <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                3. {tutorial.outputTable.title}
              </div>
              <div className="overflow-x-auto rounded-xl border-2 border-emerald-400/70 bg-emerald-50/70 dark:bg-emerald-950/40">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-emerald-100/90 text-emerald-950 dark:bg-emerald-900/60 dark:text-emerald-100">
                    <tr>
                      {tutorial.outputTable.columns.map((col) => (
                        <th key={col} scope="col" className="px-2.5 py-1.5 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tutorial.outputTable.rows.map((row, idx) => (
                      <tr key={idx} className="border-t border-emerald-300/60 dark:border-emerald-800">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-2.5 py-1.5 font-semibold text-emerald-950 dark:text-emerald-100"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Key Takeaways */}
        <div className="mt-4 rounded-2xl border-2 border-amber-300/80 bg-amber-50/80 p-3.5 dark:border-amber-700/70 dark:bg-amber-950/35">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-300">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            Ingat Poin Penting Ini:
          </div>
          <ul className="space-y-1 text-xs font-medium text-amber-950 dark:text-amber-100">
            {tutorial.takeaways.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Button */}
        <div className="mt-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-[var(--color-muted-foreground)]">
            Siap menerapkan konsep ini pada kasus nyata di ruangan?
          </p>
          <button
            type="button"
            onClick={onEnterRoom}
            className="clay-btn-accent inline-flex min-h-[48px] items-center justify-center gap-2 px-6 py-3 text-sm font-extrabold sm:text-base"
          >
            Saya Paham, Masuk Ruangan!
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
