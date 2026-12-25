import { ArrowRight, BookOpen, CheckCircle2, Code2, Lightbulb, Sparkles } from 'lucide-react';
import type { Chapter, GameLevel, LevelTutorial } from '@/types/game';
import { Magnetic } from '@/components/motion/MagneticButton';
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
      <div className="neo-card-accent overflow-hidden">
        {/* Top Zine Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-3 border-[var(--color-border)] bg-[#6d28d9] px-4 py-2.5 text-white sm:px-6">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase">
            <BookOpen className="h-4 w-4 text-[#b8f229]" aria-hidden="true" />
            <span>TUTORIAL PRA-LEVEL // {tutorial.conceptTag}</span>
          </div>
          <span className="rounded border-2 border-[#141414] bg-[#b8f229] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#141414] uppercase">
            LEVEL {level.orderIndex}
          </span>
        </div>

        <div className="p-5 sm:p-7">
          {/* Header */}
          <div className="flex items-center gap-3.5 border-b-2.5 border-[var(--color-border)] pb-4">
            <div className="shrink-0 rounded-md border-2.5 border-[var(--color-border)] bg-[#ff9f1c] p-1.5 shadow-[3px_3px_0px_0px_var(--color-shadow)]">
              <CharacterSprite avatar={level.sceneConfig.npc.avatar} expression="selected" size={58} />
            </div>
            <div>
              <h1
                id="tutorial-briefing-title"
                className="font-display text-2xl font-bold text-[var(--color-foreground)] uppercase sm:text-3xl"
              >
                {tutorial.title}
              </h1>
              <p className="font-mono text-xs font-bold text-[var(--color-muted-foreground)] uppercase">
                {chapter.title} • {level.title}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm font-semibold leading-relaxed text-[var(--color-foreground)] sm:text-base">
            {tutorial.intro}
          </p>

          {/* Distinct Case Example Box */}
          <div className="neo-panel mt-5 p-4 sm:p-5">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded border-2 border-[#141414] bg-[#ff5e7e] px-2.5 py-1 font-mono text-[11px] font-black text-[#141414] uppercase shadow-[2px_2px_0px_0px_#141414]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tutorial.caseTitle}</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="mb-1.5 font-mono text-[11px] font-black text-[var(--color-foreground)] uppercase">
                  1. {tutorial.inputTable.title}
                </div>
                <div className="overflow-x-auto rounded border-2 border-[var(--color-border)] bg-[var(--color-card)]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b-2 border-[var(--color-border)] bg-[#141414] text-[#f6f2e6]">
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
                        <tr key={idx} className="border-t border-[var(--color-border)]/40">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-2.5 py-1.5 font-semibold text-[var(--color-foreground)]">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="md:col-span-4">
                <div className="mb-1.5 flex items-center gap-1 font-mono text-[11px] font-black text-[var(--color-foreground)] uppercase">
                  <Code2 className="h-3.5 w-3.5 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
                  2. Contoh SQL
                </div>
                <pre className="h-[calc(100%-22px)] overflow-x-auto rounded border-2 border-[var(--color-border)] bg-[#141414] p-3 font-mono text-xs leading-relaxed text-[#b8f229]">
                  <code>{tutorial.exampleSql}</code>
                </pre>
              </div>

              <div className="md:col-span-3">
                <div className="mb-1.5 flex items-center gap-1 font-mono text-[11px] font-black text-[var(--color-foreground)] uppercase">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#b8f229]" aria-hidden="true" />
                  3. {tutorial.outputTable.title}
                </div>
                <div className="overflow-x-auto rounded border-2 border-[var(--color-border)] bg-[#e8fcd9] dark:bg-[#193022]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b-2 border-[var(--color-border)] bg-[#b8f229] text-[#141414]">
                      <tr>
                        {tutorial.outputTable.columns.map((col) => (
                          <th key={col} scope="col" className="px-2.5 py-1.5 font-black">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tutorial.outputTable.rows.map((row, idx) => (
                        <tr key={idx} className="border-t border-[var(--color-border)]/40">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-2.5 py-1.5 font-bold text-[#141414] dark:text-[#f6f2e6]"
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
          <div className="mt-4 rounded-md border-2.5 border-[var(--color-border)] bg-[#fff7d6] p-3.5 text-[#141414] shadow-[4px_4px_0px_0px_var(--color-shadow)] dark:bg-[#2a2614] dark:text-[#f6f2e6]">
            <div className="mb-1.5 flex items-center gap-1.5 font-mono text-xs font-black uppercase">
              <Lightbulb className="h-4 w-4 text-[#ff9f1c]" aria-hidden="true" />
              Poin Kunci:
            </div>
            <ul className="space-y-1 text-xs font-semibold">
              {tutorial.takeaways.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-none bg-[#141414] dark:bg-[#b8f229]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action CTA */}
          <div className="mt-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
            <p className="font-mono text-xs font-bold text-[var(--color-muted-foreground)] uppercase">
              SIAP PRAKTIK DI RUANGAN SEKARANG?
            </p>
            <Magnetic className="w-full sm:w-auto">
              <button
                type="button"
                onClick={onEnterRoom}
                className="neo-btn-accent inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-black uppercase sm:w-auto sm:text-base"
              >
                Saya Paham, Masuk Ruangan!
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
