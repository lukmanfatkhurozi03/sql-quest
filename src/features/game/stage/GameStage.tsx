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
      wrapper: 'bg-gradient-to-b from-amber-100 via-orange-50 to-amber-100/90 border-amber-300',
      floor: 'bg-amber-800/15 border-t-2 border-amber-300/70',
      boardBg: 'bg-stone-800 border-amber-500 text-amber-100',
      boardTitle: 'PAPAN KASIR KAFE',
    };
  }
  if (theme === 'analyst_office') {
    return {
      wrapper: 'bg-gradient-to-b from-sky-100 via-indigo-50 to-slate-100 border-indigo-300',
      floor: 'bg-indigo-900/10 border-t-2 border-indigo-300/70',
      boardBg: 'bg-slate-900 border-indigo-400 text-indigo-100',
      boardTitle: 'STARTUP DATA SCREEN',
    };
  }
  return {
    wrapper: 'bg-gradient-to-b from-indigo-100/90 via-sky-50 to-amber-50/90 border-indigo-300',
    floor: 'bg-amber-700/15 border-t-2 border-amber-300/70',
    boardBg: 'bg-emerald-900 border-amber-700 text-emerald-50',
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
      className={`clay-card relative overflow-hidden p-4 sm:p-5 ${backdrop.wrapper}`}
    >
      {/* Decorative room top element */}
      {sceneConfig.theme === 'cafe_shop' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex h-5 overflow-hidden opacity-80"
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`h-full flex-1 rounded-b-lg ${i % 2 === 0 ? 'bg-orange-500' : 'bg-amber-50'}`}
            />
          ))}
        </div>
      )}

      {/* Room Board / Wall Header */}
      <div className="relative z-10 mx-auto mb-4 max-w-xl">
        <div
          className={`rounded-2xl border-4 px-4 py-2.5 text-center shadow-inner ${backdrop.boardBg}`}
        >
          <div className="flex items-center justify-center gap-2 text-[11px] font-bold tracking-widest uppercase opacity-80">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backdrop.boardTitle}</span>
          </div>

          {sceneConfig.visualMode === 'scoreboard_metric' ? (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
              {sceneState.scoreboardEntries.length > 0 ? (
                sceneState.scoreboardEntries.map((entry, idx) => (
                  <motion.div
                    key={`${entry.label}-${idx}`}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`rounded-xl border-2 px-3.5 py-1.5 ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-amber-300/60 bg-white/10 text-white'
                    }`}
                  >
                    <div className="text-[11px] font-medium opacity-80">{entry.label}</div>
                    <div className="font-mono text-lg font-bold tracking-tight">{entry.value}</div>
                  </motion.div>
                ))
              ) : (
                <p className="py-1 font-mono text-sm opacity-75">
                  {isRunning ? 'Menghitung hasil SQL...' : 'Jalankan SQL untuk menampilkan angka di papan'}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-1 text-xs font-medium opacity-90">
              {sceneConfig.visualMode === 'podium_rank'
                ? 'Urutkan hasil SQL untuk menaikkan juara 1, 2, dan 3 ke podium!'
                : hasAnySelection
                  ? `${sceneState.selectedEntityIds.length} karakter terpilih oleh query SQL kamu`
                  : 'Karakter yang cocok dengan hasil SQL kamu akan maju ke depan!'}
            </p>
          )}
        </div>
      </div>

      {/* Interactive Stage Area */}
      <div className="relative z-10 min-h-[195px] px-1 pt-6 pb-3 sm:min-h-[215px]">
        {sceneConfig.visualMode === 'podium_rank' && sceneState.podiumOrder.length > 0 ? (
          /* PODIUM MODE */
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            {[2, 1, 3].map((slotRank) => {
              const podiumItem = sceneState.podiumOrder.find((p) => p.rank === slotRank);
              const entity = podiumItem
                ? sceneConfig.entities.find((e) => e.id === podiumItem.entityId)
                : null;
              const heightClass =
                slotRank === 1 ? 'h-24 bg-amber-400 border-amber-600' : slotRank === 2 ? 'h-16 bg-slate-300 border-slate-500' : 'h-12 bg-orange-300 border-orange-500';

              return (
                <div key={slotRank} className="flex w-28 flex-col items-center sm:w-32">
                  {entity && (
                    <motion.div
                      initial={{ y: -24, opacity: 0, scale: 0.8 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 18, delay: slotRank * 0.08 }}
                      className="flex flex-col items-center"
                    >
                      {podiumItem?.metricText && (
                        <span className="mb-1 rounded-full border-2 border-indigo-200 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-900 shadow-sm">
                          {podiumItem.metricText}
                        </span>
                      )}
                      <CharacterSprite
                        avatar={entity.avatar}
                        shirtColor={entity.shirtColor}
                        hairColor={entity.hairColor}
                        skinTone={entity.skinTone}
                        expression={isCorrect ? 'happy' : 'confused'}
                        size={76}
                      />
                      <span className="mt-0.5 rounded-lg bg-white/95 px-2 py-0.5 text-xs font-extrabold text-indigo-950 shadow-sm">
                        {entity.label}
                      </span>
                    </motion.div>
                  )}
                  <div
                    className={`mt-1.5 flex w-full flex-col items-center justify-center rounded-t-2xl border-3 font-display text-xl font-extrabold text-slate-900 shadow-md ${heightClass}`}
                  >
                    <Award className="h-4 w-4 opacity-80" aria-hidden="true" />#{slotRank}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* LINEUP / HIGHLIGHT ENTITIES MODE */
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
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
                    y: isSelected ? -16 : 0,
                    scale: isSelected ? 1.07 : hasAnySelection ? 0.93 : 1,
                    opacity: hasAnySelection && !isSelected ? 0.52 : 1,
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
                        className={`mb-1 whitespace-nowrap rounded-xl border-2 px-2 py-0.5 text-[11px] font-bold shadow-sm ${
                          isCorrect
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                            : 'border-amber-400 bg-amber-50 text-amber-950'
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
                        className={`absolute -bottom-1 h-4 w-16 rounded-full blur-[2px] ${
                          isCorrect ? 'bg-emerald-400/50' : 'bg-indigo-400/45'
                        }`}
                      />
                    )}
                    <CharacterSprite
                      avatar={entity.avatar}
                      shirtColor={entity.shirtColor}
                      hairColor={entity.hairColor}
                      skinTone={entity.skinTone}
                      expression={entityExpression}
                      size={78}
                    />
                  </div>

                  {/* Desk / Nameplate */}
                  <div
                    className={`mt-1 w-full max-w-[116px] rounded-xl border-2 px-2 py-1 text-center transition-colors ${
                      isSelected
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 shadow-sm'
                          : 'border-indigo-500 bg-white text-indigo-950 shadow-sm'
                        : 'border-indigo-200/80 bg-white/85 text-slate-800'
                    }`}
                  >
                    <div className="truncate text-xs font-extrabold">{entity.label}</div>
                    {entity.sublabel && (
                      <div className="truncate text-[10px] font-medium text-slate-500">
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
      <div className={`-mx-5 mt-1 mb-3 h-2.5 ${backdrop.floor}`} aria-hidden="true" />

      {/* NPC Mission / Reactive Dialog Box */}
      <div
        role="status"
        aria-live="polite"
        className={`relative z-10 flex items-center gap-3 rounded-2xl border-2.5 p-3 shadow-sm transition-colors ${
          isCorrect
            ? 'border-emerald-400 bg-emerald-50/95 text-emerald-950'
            : isWrong
              ? 'border-orange-300 bg-orange-50/95 text-orange-950'
              : 'border-indigo-200 bg-white/95 text-indigo-950'
        }`}
      >
        <div className="shrink-0 rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-1">
          <CharacterSprite
            avatar={sceneConfig.npc.avatar}
            expression={isCorrect ? 'happy' : isWrong ? 'confused' : 'idle'}
            size={54}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold">{sceneConfig.npc.name}</span>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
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
          <p className="mt-1 flex items-start gap-1.5 text-sm font-medium leading-snug">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
            <span>{sceneState.npcDialog}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
