import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  Eye,
  Lightbulb,
  MapPin,
  MessageSquareText,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import { JOB_CONTRACTS } from '@/data/jobs';
import { sfx } from '@/lib/audio/sfx';
import { sqlEngine } from '@/lib/sql-engine/engine';
import { gradeQueryResult } from '@/lib/sql-engine/grader';
import { useGameStore } from '@/store/gameStore';
import type { GradingResult, QueryResultData } from '@/types/game';
import { SqlEditor } from '@/features/game/console/SqlEditor';
import { TableInspector } from '@/features/game/console/TableInspector';
import { ResultTable } from '@/features/game/console/ResultTable';
import { VictoryModal } from '@/features/game/modals/VictoryModal';

type MobileTab = 'editor' | 'tables' | 'result' | 'hints';

export function JobWorkspacePage() {
  const { jobSlug } = useParams();
  const navigate = useNavigate();

  const job = useMemo(
    () => JOB_CONTRACTS.find((j) => j.slug === jobSlug) ?? JOB_CONTRACTS[0],
    [jobSlug],
  );

  const progress = useGameStore((s) => s.jobProgress);
  const recordJobTicketCompletion = useGameStore((s) => s.recordJobTicketCompletion);

  const [ticketIndex, setTicketIndex] = useState(0);
  const ticket = job.tickets[ticketIndex] ?? job.tickets[0];
  const hasNextTicket = ticketIndex < job.tickets.length - 1;

  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');
  const [sqlText, setSqlText] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const [tablePreviews, setTablePreviews] = useState<Record<string, QueryResultData>>({});
  const [loadingPreviews, setLoadingPreviews] = useState(true);

  const [result, setResult] = useState<QueryResultData | null>(null);
  const [grading, setGrading] = useState<GradingResult | null>(null);
  const [syntaxError, setSyntaxError] = useState<string | null>(null);

  const [victoryOpen, setVictoryOpen] = useState(false);
  const [victoryMeta, setVictoryMeta] = useState<{
    stars: number;
    xpDelta: number;
    badges: string[];
  }>({ stars: 0, xpDelta: 0, badges: [] });

  // Load previews when contract changes
  useEffect(() => {
    setTicketIndex(0);
    let active = true;
    setLoadingPreviews(true);
    const tableNames = job.schemaPreview.map((s) => s.tableName);
    sqlEngine
      .previewTables(job.setupSql, tableNames)
      .then((previews) => {
        if (active) setTablePreviews(previews);
      })
      .catch(() => {
        if (active) setTablePreviews({});
      })
      .finally(() => {
        if (active) setLoadingPreviews(false);
      });

    return () => {
      active = false;
    };
  }, [job]);

  // Reset blank console & output whenever ticket switches
  useEffect(() => {
    setSqlText('');
    setMobileTab('editor');
    setAttempts(0);
    setRevealedHints(0);
    setShowSolution(false);
    setResult(null);
    setGrading(null);
    setSyntaxError(null);
    setVictoryOpen(false);
  }, [ticket.id]);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    sfx.playClick();
    setIsRunning(true);
    setSyntaxError(null);

    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    try {
      const { userResult, expectedResult } = await sqlEngine.runAndGrade(
        job.setupSql,
        sqlText,
        ticket.solutionSql,
      );

      const effectiveHints = showSolution ? Math.max(2, revealedHints) : revealedHints;
      const grade = gradeQueryResult({
        actual: userResult,
        expected: expectedResult,
        config: ticket.gradingConfig,
        visualMode: 'scoreboard_metric',
        attempts: nextAttempt,
        hintsUsed: effectiveHints,
      });

      setResult(userResult);
      setGrading(grade);

      if (grade.isCorrect) {
        sfx.playVictory();
        const saved = await recordJobTicketCompletion({
          ticketId: ticket.id,
          sql: sqlText,
          stars: grade.starsEarned,
          xpReward: ticket.xpReward,
          attempts: nextAttempt,
          hintsUsed: effectiveHints,
        });
        setVictoryMeta({
          stars: grade.starsEarned,
          xpDelta: saved.xpDelta,
          badges: saved.newlyUnlockedBadges,
        });
        window.setTimeout(() => setVictoryOpen(true), 450);
      } else {
        sfx.playError();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      sfx.playError();
      setSyntaxError(msg);
      setResult(null);
      setGrading(null);
    } finally {
      setIsRunning(false);
    }
  }, [attempts, isRunning, job.setupSql, recordJobTicketCompletion, revealedHints, showSolution, sqlText, ticket]);

  const handleReset = useCallback(() => {
    sfx.playClick();
    setSqlText('');
    setResult(null);
    setGrading(null);
    setSyntaxError(null);
  }, []);

  const doneCount = job.tickets.filter((t) => progress[t.id]?.status === 'completed').length;

  const hintsCard = (
    <div className="neo-card p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[var(--color-foreground)] uppercase">
          <Lightbulb className="h-4 w-4 text-[#ff9f1c]" aria-hidden="true" />
          <span>Hint & Solusi</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              if (revealedHints < ticket.hints.length) setRevealedHints((h) => h + 1);
            }}
            disabled={revealedHints >= ticket.hints.length}
            className="neo-btn-secondary min-h-[36px] px-3 py-1 font-mono text-xs font-black uppercase disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hint ({revealedHints}/{ticket.hints.length})
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setShowSolution((v) => !v);
            }}
            className="neo-btn-secondary inline-flex min-h-[36px] items-center gap-1 px-2.5 py-1 font-mono text-xs font-black uppercase"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {showSolution ? 'Tutup' : 'Solusi'}
          </button>
        </div>
      </div>

      {revealedHints > 0 && (
        <ul className="mt-3 space-y-2">
          {ticket.hints.slice(0, revealedHints).map((hint, idx) => (
            <li
              key={idx}
              className="rounded border-2 border-[var(--color-border)] bg-[#fff7d6] px-3 py-2 text-xs font-semibold text-[#141414] dark:bg-[#2a2614] dark:text-[#f6f2e6]"
            >
              <strong>HINT {idx + 1}:</strong> {hint}
            </li>
          ))}
        </ul>
      )}

      {showSolution && (
        <div className="mt-3 rounded border-2.5 border-[var(--color-border)] bg-[#141414] p-3">
          <div className="mb-1.5 font-mono text-[11px] font-black text-[#b8f229] uppercase">
            Contoh Query Solusi (Ketik ulang di console untuk berlatih)
          </div>
          <code className="block whitespace-pre-wrap font-mono text-xs text-[#f6f2e6]">
            {ticket.solutionSql}
          </code>
        </div>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-5">
      {/* Top Organization Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            to="/jobs"
            aria-label="Kembali ke Bursa Proyek"
            className="neo-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-black uppercase"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bursa Proyek</span>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-black text-[#6d28d9] uppercase dark:text-[#b8f229]">
              <span>{job.sectorLabel}</span>
              <span>//</span>
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {job.city}
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-[var(--color-foreground)] uppercase sm:text-2xl">
              {job.organization}
            </h1>
          </div>
        </div>

        <div className="neo-badge flex items-center gap-2 bg-[var(--color-card)] px-3 py-1.5 font-mono text-xs font-black text-[var(--color-foreground)]">
          <Briefcase className="h-4 w-4 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
          <span>
            {doneCount}/{job.tickets.length} TIKET SELESAI
          </span>
        </div>
      </div>

      {/* Ticket Switcher Bar with Tab Pill Glide */}
      <div
        role="tablist"
        aria-label="Pilih tiket permintaan data"
        className="mb-4 grid grid-cols-3 gap-2 rounded-md border-2.5 border-[var(--color-border)] bg-[var(--color-card)] p-1.5 shadow-[4px_4px_0px_0px_var(--color-shadow)]"
      >
        {job.tickets.map((t, idx) => {
          const active = idx === ticketIndex;
          const isDone = progress[t.id]?.status === 'completed';
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                sfx.playClick();
                setTicketIndex(idx);
              }}
              className={`relative flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded px-2 py-1.5 font-mono text-xs font-black uppercase transition-colors ${
                active ? 'text-[#141414]' : 'text-[var(--color-foreground)] hover:bg-[var(--color-panel)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="job-ticket-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded border-2 border-[#141414] bg-[#b8f229] shadow-[2px_2px_0px_0px_#141414]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5 truncate">
                {isDone && (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#141414]' : 'text-emerald-600 dark:text-[#b8f229]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">
                  Tiket #{t.orderIndex}
                  <span className="hidden md:inline"> • {t.title}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Client Brief Card */}
      <section className="neo-card-accent mb-4 overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b-3 border-[var(--color-border)] px-4 py-2 text-[#141414]"
          style={{ backgroundColor: job.accentColor }}
        >
          <div className="flex items-center gap-2 font-mono text-xs font-black uppercase">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>
              TIKET #{ticket.orderIndex} • {ticket.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded border-2 border-[#141414] bg-white px-2 py-0.5 font-mono text-[10px] font-black uppercase">
              {ticket.difficulty}
            </span>
            <span className="inline-flex items-center gap-1 rounded border-2 border-[#141414] bg-[#141414] px-2 py-0.5 font-mono text-[10px] font-black text-[#b8f229]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />+{ticket.xpReward} XP
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold text-[var(--color-foreground)] uppercase">
              {ticket.requesterName}
            </span>
            <span className="rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--color-foreground)] uppercase">
              {ticket.requesterRole}
            </span>
          </div>
          <p className="text-sm font-semibold leading-relaxed text-[var(--color-foreground)] sm:text-base">
            {ticket.ticketMessage}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--color-border)]/30 pt-2.5">
            <span className="font-mono text-xs font-bold text-[#6d28d9] dark:text-[#b8f229]">
              Format Output: {ticket.expectedColumnsNote}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ticket.topics.map((tp) => (
                <span
                  key={tp}
                  className="rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--color-foreground)] uppercase"
                >
                  {tp}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Responsive Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Desktop Left: Table Inspector */}
        <div className="hidden flex-col gap-4 lg:col-span-6 lg:flex">
          <TableInspector
            schemas={job.schemaPreview}
            previews={tablePreviews}
            loading={loadingPreviews}
          />
          {hintsCard}
        </div>

        {/* Mobile Tab Switcher (< lg) */}
        <div className="lg:hidden">
          <div
            role="tablist"
            aria-label="Panel kerja seluler"
            className="grid grid-cols-4 gap-1.5 rounded-md border-2.5 border-[var(--color-border)] bg-[var(--color-card)] p-1.5 shadow-[4px_4px_0px_0px_var(--color-shadow)]"
          >
            {(
              [
                { id: 'editor', label: 'SQL', icon: Code2 },
                { id: 'tables', label: 'Tabel', icon: Database },
                { id: 'result', label: 'Hasil', icon: TableProperties },
                { id: 'hints', label: 'Hint', icon: Lightbulb },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mobileTab === tab.id;
              const hasBadge =
                tab.id === 'result' && (Boolean(syntaxError) || Boolean(result));
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    sfx.playClick();
                    setMobileTab(tab.id);
                  }}
                  className={`relative flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded font-mono text-xs font-black uppercase transition-colors ${
                    active ? 'text-[#141414]' : 'text-[var(--color-muted-foreground)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="job-mobile-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded border-2 border-[#141414] bg-[#b8f229] shadow-[2px_2px_0px_0px_#141414]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                    {hasBadge && !active && (
                      <span
                        className={`h-2 w-2 rounded-xs border border-[#141414] ${
                          syntaxError ? 'bg-[#ff5e7e]' : grading?.isCorrect ? 'bg-[#b8f229]' : 'bg-[#ff9f1c]'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 space-y-3">
            {mobileTab === 'editor' && (
              <>
                <SqlEditor
                  value={sqlText}
                  onChange={setSqlText}
                  onRun={handleRun}
                  onReset={handleReset}
                  isRunning={isRunning}
                  schemaPreview={job.schemaPreview}
                  helperChips={ticket.helperChips}
                />
                {syntaxError && (
                  <div
                    role="alert"
                    className="rounded border-2.5 border-[var(--color-border)] bg-[#ffe4ea] p-3 font-mono text-xs font-bold text-[#141414] dark:bg-[#3a1622] dark:text-[#f6f2e6]"
                  >
                    {syntaxError}
                  </div>
                )}
              </>
            )}
            {mobileTab === 'tables' && (
              <TableInspector
                schemas={job.schemaPreview}
                previews={tablePreviews}
                loading={loadingPreviews}
              />
            )}
            {mobileTab === 'result' && (
              <ResultTable result={result} grading={grading} syntaxError={syntaxError} />
            )}
            {mobileTab === 'hints' && hintsCard}
          </div>
        </div>

        {/* Desktop Right: SQL Console + Output */}
        <div className="hidden flex-col gap-4 lg:col-span-6 lg:flex">
          <SqlEditor
            value={sqlText}
            onChange={setSqlText}
            onRun={handleRun}
            onReset={handleReset}
            isRunning={isRunning}
            schemaPreview={job.schemaPreview}
            helperChips={ticket.helperChips}
          />
          <ResultTable result={result} grading={grading} syntaxError={syntaxError} />
        </div>
      </div>

      <VictoryModal
        open={victoryOpen}
        levelTitle={`${job.organization} — ${ticket.title}`}
        starsEarned={victoryMeta.stars}
        xpDelta={victoryMeta.xpDelta}
        explanationMd={ticket.explanationMd}
        newlyUnlockedBadges={victoryMeta.badges}
        hasNextLevel={hasNextTicket}
        onClose={() => setVictoryOpen(false)}
        onNextLevel={() => {
          setVictoryOpen(false);
          if (hasNextTicket) {
            setTicketIndex((i) => i + 1);
          } else {
            navigate('/jobs');
          }
        }}
      />
    </main>
  );
}
