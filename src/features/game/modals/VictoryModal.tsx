import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { ArrowRight, Award, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import { BADGES } from '@/data/curriculum';

interface VictoryModalProps {
  open: boolean;
  levelTitle: string;
  starsEarned: number;
  xpDelta: number;
  explanationMd: string;
  newlyUnlockedBadges: string[];
  hasNextLevel: boolean;
  onClose: () => void;
  onNextLevel: () => void;
}

export function VictoryModal({
  open,
  levelTitle,
  starsEarned,
  xpDelta,
  explanationMd,
  newlyUnlockedBadges,
  hasNextLevel,
  onClose,
  onNextLevel,
}: VictoryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        void confetti({
          particleCount: 80,
          spread: 72,
          origin: { y: 0.55 },
          colors: ['#B8F229', '#6D28D9', '#FF5E7E', '#FF9F1C'],
        });
      }
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const unlockedBadgeDetails = BADGES.filter((b) => newlyUnlockedBadges.includes(b.id));

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="victory-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="p-3"
    >
      <div className="neo-card-accent relative overflow-hidden">
        <div className="flex items-center justify-between border-b-3 border-[var(--color-border)] bg-[#b8f229] px-5 py-2.5 text-[#141414]">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            MISSION COMPLETE!
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog kemenangan"
            className="cursor-pointer rounded border-2 border-[#141414] bg-white p-1 text-[#141414] hover:bg-[#ff5e7e]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 text-center sm:p-6">
          <h1
            id="victory-modal-title"
            className="font-display text-2xl font-bold text-[var(--color-foreground)] uppercase"
          >
            {levelTitle}
          </h1>

          {/* Stars Row */}
          <div
            className="my-4 flex items-center justify-center gap-3"
            aria-label={`Meraih ${starsEarned} dari 3 bintang`}
          >
            {[1, 2, 3].map((idx) => {
              const filled = idx <= starsEarned;
              return (
                <motion.div
                  key={idx}
                  initial={{ scale: 0.4, rotate: -18, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 16, delay: idx * 0.1 }}
                >
                  <Star
                    className={`h-11 w-11 ${
                      filled
                        ? 'fill-[#ff9f1c] text-[#141414] dark:text-[#ff9f1c]'
                        : 'fill-slate-200 text-slate-400 dark:fill-slate-700 dark:text-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                </motion.div>
              );
            })}
          </div>

          {/* XP Earned Stamp */}
          <div className="neo-badge mb-4 inline-flex items-center gap-2 bg-[#6d28d9] px-4 py-1.5 font-mono text-sm font-black text-white uppercase">
            <span>{xpDelta > 0 ? `+${xpDelta} XP EARNED!` : 'LEVEL MASTERED!'}</span>
          </div>

          {unlockedBadgeDetails.length > 0 && (
            <div className="mb-4 rounded border-2.5 border-[var(--color-border)] bg-[#fff7d6] p-3 text-left text-[#141414] dark:bg-[#2a2614] dark:text-[#f6f2e6]">
              <div className="flex items-center gap-1.5 font-mono text-xs font-black uppercase">
                <Award className="h-4 w-4 text-[#ff9f1c]" aria-hidden="true" />
                Badge Baru Terbuka!
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {unlockedBadgeDetails.map((b) => (
                  <span
                    key={b.id}
                    className="rounded border-2 border-[#141414] bg-[#b8f229] px-2.5 py-0.5 font-mono text-xs font-black text-[#141414]"
                  >
                    {b.title}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="neo-panel mb-5 p-3.5 text-left text-xs leading-relaxed">
            <div className="mb-1 font-mono text-[11px] font-black text-[#6d28d9] uppercase dark:text-[#b8f229]">
              // KONSEP DATA ANALYST
            </div>
            <p className="font-medium text-[var(--color-foreground)]">{explanationMd}</p>
          </div>

          <div className="flex flex-col-reverse items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClose}
              className="neo-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-black uppercase"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Ulangi
            </button>
            <button
              type="button"
              autoFocus
              onClick={onNextLevel}
              className="neo-btn-accent inline-flex min-h-[44px] items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-black uppercase sm:text-sm"
            >
              {hasNextLevel ? 'Misi Berikutnya' : 'Peta Dunia'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
