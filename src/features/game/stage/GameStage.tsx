import { motion, AnimatePresence } from 'motion/react';
import { Award, CheckCircle2, Sparkles, AlertTriangle, MessageCircle } from 'lucide-react';
import type { BoundSceneState, SceneConfig } from '@/types/game';
import { CharacterSprite } from './CharacterSprite';

interface GameStageProps {
  sceneConfig: SceneConfig;
  sceneState: BoundSceneState;
  isRunning: boolean;
}

function getThemeBackdrop(theme: SceneConfig['theme']) {
  if (theme === 'cafe_shop') {
    return {
      wrapper:
        'bg-gradient-to-b from-amber-100 via-orange-50 to-amber-100/90 border-amber-300 dark:from-stone-900 dark:via-amber-950/70 dark:to-stone-900 dark:border-amber-700/70',
      floor: 'bg-amber-800/15 border-t-2 border-amber-300/70 dark:bg-amber-950/50 dark:border-amber-800/60',
      boardBg: 'bg-stone-800 border-amber-500 text-amber-100 dark:bg-stone-950 dark:border-amber-600',
      boardTitle: 'PAPAN KASIR KAFE',
    };
  }
  if (theme === 'analyst_office') {
    return {
      wrapper:
        'bg-gradient-to-b from-sky-100 via-indigo-50 to-slate-100 border-indigo-300 dark:from-slate-900 dark:via-indigo-950/75 dark:to-slate-900 dark:border-indigo-700/70',
      floor: 'bg-indigo-900/10 border-t-2 border-indigo-300/70 dark:bg-indigo-950/60 dark:border-indigo-800/60',
      boardBg: 'bg-slate-900 border-indigo-400 text-indigo-100 dark:bg-slate-950 dark:border-indigo-500',
      boardTitle: 'STARTUP DATA SCREEN',
    };
  }
  return {
    wrapper:
      'bg-gradient-to-b from-indigo-100/90 via-sky-50 to-amber-50/90 border-indigo-300 dark:from-indigo-950/85 dark:via-slate-900 dark:to-indigo-950/70 dark:border-indigo-700/70',
    floor: 'bg-amber-700/15 border-t-2 border-amber-300/70 dark:bg-indigo-950/60 dark:border-indigo-800/60',
    boardBg: 'bg-emerald-900 border-amber-700 text-emerald-50 dark:bg-emerald-950 dark:border-amber-600',
    boardTitle: 'PAPAN TULIS KELAS 10A',
  };
}

export function GameStage({ sceneConfig, sceneState, isRunning }: GameStageProps) {
  const backdrop = getThemeBackdrop(sceneConfig.theme);
  const hasAnySelection = sceneState.selectedEntityIds.length > 0;
  const isCorrect = sceneState.feedbackType === 'correct';
  const isWrong = sceneState.feedbackType !== 'idle' && sceneState.feedbackType !== 'correct';

  return (
    <section
      aria-label="Panggung Game 2D SQL Quest"
      className={`clay-card relative overflow-hidden p-3 sm:p-5 ${backdrop.wrapper}`}
    >
      {/* Decorative cafe awning */}
      {sceneConfig.theme === 'cafe_shop' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex h-4 overflow-hidden opacity-80 sm:h-5"
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`h-full flex-1 rounded-b-lg ${
                i % 2 === 0 ? 'bg-orange-500 dark:bg-orange-600' : 'bg-amber-50 dark:bg-amber-200/80'
              }`}
            />
          ))}
        </div>
      )}

      {/* Room Board / Wall Header */}
      <div className="relative z-10 mx-auto mb-3 max-w-xl sm:mb-4">
        <div
          className={`rounded-2xl border-3 px-3 py-2 text-center shadow-inner sm:border-4 sm:px-4 sm:py-2.5 ${backdrop.boardBg}`}
        >
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-widest uppercase opacity-80 sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backdrop.boardTitle}</span>
          </div>

          {sceneConfig.visualMode === 'scoreboard_metric' ? (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {sceneState.scoreboardEntries.length > 0 ? (
                sceneState.scoreboardEntries.map((entry, idx) => (
                  <motion.div
                    key={`${entry.label}-${idx}`}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`rounded-xl border-2 px-3 py-1 sm:px-3.5 sm:py-1.5 ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-amber-300/60 bg-white/10 text-white'
                    }`}
                  >
                    <div className="text-[10px] font-medium opacity-80 sm:text-[11px]">{entry.label}</div>
                    <div className="font-mono text-base font-bold tracking-tight sm:text-lg">{entry.value}</div>
                  </motion.div>
                ))
              ) : (
                <p className="py-1 font-mono text-xs opacity-75 sm:text-sm">
                  {isRunning ? 'Menghitung hasil SQL...' : 'Jalankan SQL untuk menampilkan angka di papan'}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-1 text-[11px] font-medium opacity-90 sm:text-xs">
              {sceneConfig.visualMode === 'podium_rank'
                ? 'Urutkan hasil SQL untuk menaikkan juara 1, 2, dan 3 ke podium!'
                : hasAnySelection
                  ? `${sceneState.selectedEntityIds.length} karakter terpilih oleh query SQL kamu`
                  : 'Karakter yang cocok dengan hasil SQL kamu akan maju ke depan!'}
            </p>
          )}
        </div>
      </div>

      {/* Interactive Stage Area — 5 characters fit cleanly in 1 row even on mobile (375px)! */}
      <div className="relative z-10 min-h-[150px] px-0.5 pt-5 pb-2 sm:min-h-[210px] sm:px-1 sm:pt-6 sm:pb-3">
        {sceneConfig.visualMode === 'podium_rank' && sceneState.podiumOrder.length > 0 ? (
          /* PODIUM MODE */
          <div className="flex items-end justify-center gap-2 sm:gap-6">
            {[2, 1, 3].map((slotRank) => {
              const podiumItem = sceneState.podiumOrder.find((p) => p.rank === slotRank);
              const entity = podiumItem
                ? sceneConfig.entities.find((e) => e.id === podiumItem.entityId)
                : null;
              const heightClass =
                slotRank === 1
                  ? 'h-20 sm:h-24 bg-amber-400 border-amber-600'
                  : slotRank === 2
                    ? 'h-14 sm:h-16 bg-slate-300 border-slate-500'
                    : 'h-10 sm:h-12 bg-orange-300 border-orange-500';

              return (
                <div key={slotRank} className="flex w-24 flex-col items-center sm:w-32">
                  {entity && (
                    <motion.div
                      initial={{ y: -20, opacity: 0, scale: 0.8 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 18, delay: slotRank * 0.08 }}
                      className="flex flex-col items-center"
                    >
                      {podiumItem?.metricText && (
                        <span className="mb-1 max-w-[96px] truncate rounded-full border-2 border-indigo-200 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-900 shadow-sm sm:text-xs dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200">
                          {podiumItem.metricText}
                        </span>
                      )}
                      <CharacterSprite
                        avatar={entity.avatar}
                        shirtColor={entity.shirtColor}
                        hairColor={entity.hairColor}
                        skinTone={entity.skinTone}
                        expression={isCorrect ? 'happy' : 'confused'}
                        size={64}
                        className="sm:scale-110"
                      />
                      <span className="mt-0.5 rounded-lg bg-white/95 px-2 py-0.5 text-[11px] font-extrabold text-indigo-950 shadow-sm sm:text-xs dark:bg-slate-900 dark:text-indigo-100">
                        {entity.label}
                      </span>
                    </motion.div>
                  )}
                  <div
                    className={`mt-1.5 flex w-full flex-col items-center justify-center rounded-t-2xl border-3 font-display text-base font-extrabold text-slate-900 shadow-md sm:text-xl ${heightClass}`}
                  >
                    <Award className="h-3.5 w-3.5 opacity-80 sm:h-4 sm:w-4" aria-hidden="true" />#{slotRank}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* LINEUP / HIGHLIGHT ENTITIES MODE — Always 5 columns so mobile shows the whole class at once */
          <div className="grid grid-cols-5 gap-1 sm:gap-3">
            {sceneConfig.entities.map((entity) => {
              const isSelected = sceneState.selectedEntityIds.includes(entity.id);
              const entityExpression = isSelected
                ? isCorrect
                  ? 'happy'
                  : isWrong
                    ? 'confused'
                    : 'selected'
                : 'idle';

              return (
                <motion.div
                  key={entity.id}
                  layout
                  animate={{
                    y: isSelected ? -14 : 0,
                    scale: isSelected ? 1.06 : hasAnySelection ? 0.92 : 1,
                    opacity: hasAnySelection && !isSelected ? 0.48 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className="relative flex flex-col items-center"
                >
                  {/* Speech bubble when selected */}
                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.85 }}
                        className={`mb-1 max-w-full truncate rounded-lg border-2 px-1.5 py-0.5 text-[9px] font-bold shadow-sm sm:rounded-xl sm:px-2 sm:text-[11px] ${
                          isCorrect
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                            : 'border-amber-400 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                        }`}
                      >
                        {isCorrect ? entity.bubbleSelected : (entity.bubbleWrong ?? entity.bubbleSelected)}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Character Spotlight Ring */}
                  <div className="relative flex flex-col items-center">
                    {isSelected && (
                      <div
                        aria-hidden="true"
                        className={`absolute -bottom-1 h-3 w-12 rounded-full blur-[2px] sm:h-4 sm:w-16 ${
                          isCorrect ? 'bg-emerald-400/55' : 'bg-indigo-400/50'
                        }`}
                      />
                    )}
                    <div className="w-[54px] sm:w-[78px]">
                      <CharacterSprite
                        avatar={entity.avatar}
                        shirtColor={entity.shirtColor}
                        hairColor={entity.hairColor}
                        skinTone={entity.skinTone}
                        expression={entityExpression}
                        size={78}
                        className="h-auto w-full"
                      />
                    </div>
                  </div>

                  {/* Desk / Nameplate */}
                  <div
                    className={`mt-1 w-full rounded-lg border-2 px-1 py-0.5 text-center transition-colors sm:max-w-[116px] sm:rounded-xl sm:px-2 sm:py-1 ${
                      isSelected
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 shadow-sm dark:bg-emerald-950/90 dark:text-emerald-100'
                          : 'border-indigo-500 bg-white text-indigo-950 shadow-sm dark:bg-indigo-950 dark:text-indigo-100'
                        : 'border-[var(--color-border)] bg-[var(--color-card)]/90 text-[var(--color-foreground)]'
                    }`}
                  >
                    <div className="truncate text-[10px] font-extrabold sm:text-xs">{entity.label}</div>
                    {entity.sublabel && (
                      <div className="hidden truncate text-[10px] font-medium text-[var(--color-muted-foreground)] sm:block">
                        {entity.sublabel}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floor strip */}
      <div className={`-mx-5 mt-1 mb-2.5 h-2 sm:mb-3 sm:h-2.5 ${backdrop.floor}`} aria-hidden="true" />

      {/* NPC Mission / Reactive Dialog Box */}
      <div
        role="status"
        aria-live="polite"
        className={`relative z-10 flex items-center gap-2.5 rounded-2xl border-2.5 p-2.5 shadow-sm transition-colors sm:gap-3 sm:p-3 ${
          isCorrect
            ? 'border-emerald-400 bg-emerald-50/95 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-100'
            : isWrong
              ? 'border-orange-300 bg-orange-50/95 text-orange-950 dark:border-orange-600 dark:bg-orange-950/75 dark:text-orange-100'
              : 'border-[var(--color-border)] bg-[var(--color-card)]/95 text-[var(--color-foreground)]'
        }`}
      >
        <div className="shrink-0 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] p-1">
          <CharacterSprite
            avatar={sceneConfig.npc.avatar}
            expression={isCorrect ? 'happy' : isWrong ? 'confused' : 'idle'}
            size={48}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="font-display text-xs font-bold sm:text-sm">{sceneConfig.npc.name}</span>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-200">
              {sceneConfig.npc.role}
            </span>
            {isCorrect && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Misi Tuntas
              </span>
            )}
            {isWrong && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-bold text-white">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Coba Lagi
              </span>
            )}
          </div>
          <p className="mt-1 flex items-start gap-1.5 text-xs font-medium leading-snug sm:text-sm">
            <MessageCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-60 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>{sceneState.npcDialog}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
