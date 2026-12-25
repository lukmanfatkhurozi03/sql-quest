import { motion, AnimatePresence } from 'motion/react';
import { Award, CheckCircle2, Sparkles, AlertTriangle, MessageCircle, Terminal } from 'lucide-react';
import type { BoundSceneState, SceneConfig } from '@/types/game';
import { CharacterSprite } from './CharacterSprite';

interface GameStageProps {
  sceneConfig: SceneConfig;
  sceneState: BoundSceneState;
  isRunning: boolean;
}

function getThemeStyle(theme: SceneConfig['theme']) {
  if (theme === 'cafe_shop') {
    return {
      topBar: 'bg-[#ff9f1c] text-[#141414]',
      roomBg: 'bg-[#fff7e3] dark:bg-[#1f1a14]',
      boardBg: 'bg-[#141414] border-[var(--color-border)] text-[#f6f2e6]',
      boardTitle: 'STAGE_02 // KAFE KAMPUS',
    };
  }
  if (theme === 'analyst_office') {
    return {
      topBar: 'bg-[#ff5e7e] text-[#141414]',
      roomBg: 'bg-[#f4eeff] dark:bg-[#191626]',
      boardBg: 'bg-[#141414] border-[var(--color-border)] text-[#f6f2e6]',
      boardTitle: 'STAGE_03 // STARTUP OFFICE',
    };
  }
  return {
    topBar: 'bg-[#b8f229] text-[#141414]',
    roomBg: 'bg-[#faf6ea] dark:bg-[#171b28]',
    boardBg: 'bg-[#141414] border-[var(--color-border)] text-[#f6f2e6]',
    boardTitle: 'STAGE_01 // RUANG KELAS 10A',
  };
}

export function GameStage({ sceneConfig, sceneState, isRunning }: GameStageProps) {
  const style = getThemeStyle(sceneConfig.theme);
  const hasAnySelection = sceneState.selectedEntityIds.length > 0;
  const isCorrect = sceneState.feedbackType === 'correct';
  const isWrong = sceneState.feedbackType !== 'idle' && sceneState.feedbackType !== 'correct';

  return (
    <section
      aria-label="Panggung Game 2D SQL Quest"
      className="neo-card-accent overflow-hidden"
    >
      {/* Arcade Window Title Bar */}
      <div
        className={`flex items-center justify-between border-b-3 border-[var(--color-border)] px-3.5 py-2 ${style.topBar}`}
      >
        <div className="flex items-center gap-2 font-mono text-[11px] font-black uppercase sm:text-xs">
          <Terminal className="h-4 w-4" aria-hidden="true" />
          <span>{style.boardTitle}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded border-2 border-[#141414] bg-white px-1.5 py-0.5 font-mono text-[10px] font-black text-[#141414]">
            {sceneConfig.entities.length} KARAKTER
          </span>
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-3 w-3 rounded-xs border-2 border-[#141414] bg-white" />
            <span className="h-3 w-3 rounded-xs border-2 border-[#141414] bg-[#6d28d9]" />
            <span className="h-3 w-3 rounded-xs border-2 border-[#141414] bg-[#141414]" />
          </div>
        </div>
      </div>

      <div className={`p-3 sm:p-5 ${style.roomBg}`}>
        {/* Room Display Board */}
        <div className="relative z-10 mx-auto mb-3 max-w-xl sm:mb-4">
          <div
            className={`rounded-md border-2.5 px-3 py-2.5 text-center shadow-[4px_4px_0px_0px_var(--color-shadow)] sm:px-4 ${style.boardBg}`}
          >
            <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-[#b8f229] uppercase sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LIVE QUERY MONITOR</span>
            </div>

            {sceneConfig.visualMode === 'scoreboard_metric' ? (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                {sceneState.scoreboardEntries.length > 0 ? (
                  sceneState.scoreboardEntries.map((entry, idx) => (
                    <motion.div
                      key={`${entry.label}-${idx}`}
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`rounded border-2 px-3 py-1 sm:px-3.5 sm:py-1.5 ${
                        isCorrect
                          ? 'border-[#b8f229] bg-[#b8f229] text-[#141414]'
                          : 'border-[#ff9f1c] bg-[#222634] text-white'
                      }`}
                    >
                      <div className="font-mono text-[10px] font-bold uppercase opacity-80">
                        {entry.label}
                      </div>
                      <div className="font-mono text-base font-black tracking-tight sm:text-lg">
                        {entry.value}
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="py-1 font-mono text-xs text-slate-300 sm:text-sm">
                    {isRunning ? 'MENGHITUNG SQL...' : 'JALANKAN SQL UNTUK MENAMPILKAN METRIK'}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-1 font-mono text-[11px] font-bold text-[#f6f2e6] sm:text-xs">
                {sceneConfig.visualMode === 'podium_rank'
                  ? 'URUTKAN SQL UNTUK MENAIKKAN JUARA 1-2-3 KE PODIUM!'
                  : hasAnySelection
                    ? `${sceneState.selectedEntityIds.length} KARAKTER TERPILIH OLEH QUERY SQL`
                    : 'KARAKTER YANG COCOK DENGAN SQL AKAN MAJU KE DEPAN!'}
              </p>
            )}
          </div>
        </div>

        {/* Interactive Stage Area — 5 characters fit in 1 row even at 375px */}
        <div className="relative z-10 min-h-[152px] px-0.5 pt-5 pb-2 sm:min-h-[210px] sm:px-1 sm:pt-6 sm:pb-3">
          {sceneConfig.visualMode === 'podium_rank' && sceneState.podiumOrder.length > 0 ? (
            <div className="flex items-end justify-center gap-2 sm:gap-6">
              {[2, 1, 3].map((slotRank) => {
                const podiumItem = sceneState.podiumOrder.find((p) => p.rank === slotRank);
                const entity = podiumItem
                  ? sceneConfig.entities.find((e) => e.id === podiumItem.entityId)
                  : null;
                const heightClass =
                  slotRank === 1
                    ? 'h-20 sm:h-24 bg-[#b8f229] text-[#141414]'
                    : slotRank === 2
                      ? 'h-14 sm:h-16 bg-[#ff5e7e] text-[#141414]'
                      : 'h-10 sm:h-12 bg-[#ff9f1c] text-[#141414]';

                return (
                  <div key={slotRank} className="flex w-24 flex-col items-center sm:w-32">
                    {entity && (
                      <motion.div
                        initial={{ y: -20, opacity: 0, scale: 0.8 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20, delay: slotRank * 0.08 }}
                        className="flex flex-col items-center"
                      >
                        {podiumItem?.metricText && (
                          <span className="mb-1 max-w-[96px] truncate rounded border-2 border-[var(--color-border)] bg-[var(--color-card)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--color-foreground)] shadow-[2px_2px_0px_0px_var(--color-shadow)] sm:text-xs">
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
                        <span className="mt-0.5 rounded border-2 border-[var(--color-border)] bg-[var(--color-card)] px-2 py-0.5 font-display text-[11px] font-bold text-[var(--color-foreground)] uppercase sm:text-xs">
                          {entity.label}
                        </span>
                      </motion.div>
                    )}
                    <div
                      className={`mt-1.5 flex w-full flex-col items-center justify-center rounded-t-md border-3 border-[var(--color-border)] font-display text-base font-black shadow-[4px_4px_0px_0px_var(--color-shadow)] sm:text-xl ${heightClass}`}
                    >
                      <Award className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />#{slotRank}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              className={`grid ${
                sceneConfig.entities.length <= 5
                  ? 'grid-cols-5 gap-1.5 sm:gap-3'
                  : sceneConfig.entities.length <= 8
                    ? 'grid-cols-4 gap-x-1.5 gap-y-5 sm:gap-x-3 sm:gap-y-6'
                    : sceneConfig.entities.length <= 10
                      ? 'grid-cols-5 gap-x-1 gap-y-5 sm:gap-x-2.5 sm:gap-y-6'
                      : sceneConfig.entities.length <= 12
                        ? 'grid-cols-4 gap-x-1 gap-y-5 sm:grid-cols-6 sm:gap-x-2 sm:gap-y-6'
                        : 'grid-cols-5 gap-x-1 gap-y-5 sm:gap-x-2 sm:gap-y-6'
              }`}
            >
              {sceneConfig.entities.map((entity) => {
                const isSelected = sceneState.selectedEntityIds.includes(entity.id);
                const entityExpression = isSelected
                  ? isCorrect
                    ? 'happy'
                    : isWrong
                      ? 'confused'
                      : 'selected'
                  : 'idle';
                const isDense = sceneConfig.entities.length > 5;
                const isVeryDense = sceneConfig.entities.length > 10;

                return (
                  <motion.div
                    key={entity.id}
                    layout
                    animate={{
                      y: isSelected ? (isDense ? -10 : -14) : 0,
                      scale: isSelected ? 1.06 : hasAnySelection ? 0.92 : 1,
                      opacity: hasAnySelection && !isSelected ? 0.42 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="relative flex flex-col items-center"
                  >
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.85 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.85 }}
                          className={`absolute -top-5 z-20 max-w-full truncate rounded border-2 border-[#141414] px-1.5 py-0.5 font-mono text-[8px] font-black text-[#141414] shadow-[2px_2px_0px_0px_#141414] sm:text-[10px] ${
                            isCorrect ? 'bg-[#b8f229]' : 'bg-[#ff9f1c]'
                          }`}
                        >
                          {isCorrect ? entity.bubbleSelected : (entity.bubbleWrong ?? entity.bubbleSelected)}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div
                      className={
                        isVeryDense
                          ? 'w-[42px] sm:w-[56px]'
                          : isDense
                            ? 'w-[48px] sm:w-[64px]'
                            : 'w-[54px] sm:w-[78px]'
                      }
                    >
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

                    <div
                      className={`mt-1 w-full rounded border-2 border-[var(--color-border)] px-1 py-0.5 text-center shadow-[2px_2px_0px_0px_var(--color-shadow)] sm:max-w-[116px] sm:px-1.5 ${
                        isSelected
                          ? isCorrect
                            ? 'bg-[#b8f229] text-[#141414]'
                            : 'bg-[#ff5e7e] text-[#141414]'
                          : 'bg-[var(--color-card)] text-[var(--color-foreground)]'
                      }`}
                    >
                      <div className="truncate font-display text-[9px] font-bold uppercase sm:text-[11px]">
                        {entity.label}
                      </div>
                      {entity.sublabel && !isVeryDense && (
                        <div className="hidden truncate font-mono text-[9px] font-bold opacity-80 sm:block">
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

        {/* Thick Brutalist Floor Divider */}
        <div className="-mx-3 my-3 border-t-3 border-[var(--color-border)] sm:-mx-5" aria-hidden="true" />

        {/* NPC Mission / Reactive Dialog Box */}
        <div
          role="status"
          aria-live="polite"
          className={`relative z-10 flex items-center gap-2.5 rounded-md border-2.5 border-[var(--color-border)] p-2.5 shadow-[4px_4px_0px_0px_var(--color-shadow)] sm:gap-3 sm:p-3 ${
            isCorrect
              ? 'bg-[#e8fcd9] text-[#141414] dark:bg-[#193022] dark:text-[#f6f2e6]'
              : isWrong
                ? 'bg-[#ffe4ea] text-[#141414] dark:bg-[#331722] dark:text-[#f6f2e6]'
                : 'bg-[var(--color-card)] text-[var(--color-foreground)]'
          }`}
        >
          <div className="shrink-0 rounded-md border-2 border-[var(--color-border)] bg-[var(--color-panel)] p-1">
            <CharacterSprite
              avatar={sceneConfig.npc.avatar}
              expression={isCorrect ? 'happy' : isWrong ? 'confused' : 'idle'}
              size={48}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="font-display text-xs font-bold uppercase sm:text-sm">
                {sceneConfig.npc.name}
              </span>
              <span className="rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--color-foreground)] uppercase">
                {sceneConfig.npc.role}
              </span>
              {isCorrect && (
                <span className="inline-flex items-center gap-1 rounded border-2 border-[#141414] bg-[#b8f229] px-2 py-0.5 font-mono text-[10px] font-black text-[#141414] uppercase">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> CLEAR!
                </span>
              )}
              {isWrong && (
                <span className="inline-flex items-center gap-1 rounded border-2 border-[#141414] bg-[#ff5e7e] px-2 py-0.5 font-mono text-[10px] font-black text-[#141414] uppercase">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" /> RETRY
                </span>
              )}
            </div>
            <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold leading-snug sm:text-sm">
              <MessageCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{sceneState.npcDialog}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
