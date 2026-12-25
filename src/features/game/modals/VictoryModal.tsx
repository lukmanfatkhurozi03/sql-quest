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
          particleCount: 75,
          spread: 70,
          origin: { y: 0.55 },
          colors: ['#4F46E5', '#F97316', '#FACC15', '#10B981'],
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
      <div className="clay-card relative overflow-hidden p-5 text-center sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog kemenangan"
          className="absolute top-4 right-4 cursor-pointer rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] p-1.5 text-[var(--color-foreground)] transition hover:border-indigo-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          MISI SELESAI!
        </div>

        <h1
          id="victory-modal-title"
          className="font-display text-2xl font-extrabold text-[var(--color-foreground)]"
        >
          {levelTitle}
        </h1>

        {/* Stars Row */}
        <div
          className="my-4 flex items-center justify-center gap-2.5"
          aria-label={`Meraih ${starsEarned} dari 3 bintang`}
        >
          {[1, 2, 3].map((idx) => {
            const filled = idx <= starsEarned;
            return (
              <motion.div
                key={idx}
                initial={{ scale: 0.4, rotate: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15, delay: idx * 0.12 }}
              >
                <Star
                  className={`h-11 w-11 ${
                    filled
                      ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                      : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'
                  }`}
                  aria-hidden="true"
                />
              </motion.div>
            );
          })}
        </div>

        {/* XP Earned Pill */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-1.5 text-sm font-extrabold text-indigo-700 dark:text-indigo-200">
          <span>{xpDelta > 0 ? `+${xpDelta} XP Diraih!` : 'Level Sudah Dikuasai!'}</span>
        </div>

        {/* Unlocked Badges */}
        {unlockedBadgeDetails.length > 0 && (
          <div className="mb-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 text-left dark:border-amber-700 dark:bg-amber-950/60">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-200">
              <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              Badge Baru Terbuka!
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {unlockedBadgeDetails.map((b) => (
                <span
                  key={b.id}
                  className="rounded-lg bg-[var(--color-card)] px-2.5 py-1 text-xs font-bold text-[var(--color-foreground)] shadow-xs"
                >
                  {b.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Learning takeaway */}
        <div className="mb-5 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] p-3.5 text-left text-xs leading-relaxed text-[var(--color-muted-foreground)]">
          <div className="mb-1 font-bold text-indigo-700 dark:text-indigo-300">
            Konsep Data Analyst:
          </div>
          <p>{explanationMd}</p>
        </div>

        <div className="flex flex-col-reverse items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onClose}
            className="clay-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Ulangi Level
          </button>
          <button
            type="button"
            autoFocus
            onClick={onNextLevel}
            className="clay-btn-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-extrabold"
          >
            {hasNextLevel ? 'Misi Berikutnya' : 'Kembali ke Peta Dunia'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
