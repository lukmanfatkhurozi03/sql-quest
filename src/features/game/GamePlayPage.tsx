import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Code2,
  Database,
  Eye,
  GraduationCap,
  Lightbulb,
  Star,
  TableProperties,
} from 'lucide-react';
import { CHAPTERS, LEVELS } from '@/data/curriculum';
import { LEVEL_TUTORIALS } from '@/data/tutorials';
import { sfx } from '@/lib/audio/sfx';
import { sqlEngine } from '@/lib/sql-engine/engine';
import { gradeQueryResult } from '@/lib/sql-engine/grader';
import { bindQueryToScene, createInitialSceneState } from '@/lib/sql-engine/scene-binder';
import { useGameStore } from '@/store/gameStore';
import type { BoundSceneState, GradingResult, QueryResultData } from '@/types/game';
import { GameStage } from './stage/GameStage';
import { SqlEditor } from './console/SqlEditor';
import { TableInspector } from './console/TableInspector';
import { ResultTable } from './console/ResultTable';
import { VictoryModal } from './modals/VictoryModal';
import { TutorialBriefing } from './TutorialBriefing';

const SEEN_TUTORIALS_KEY = 'sql_quest_seen_tutorials_v1';

function hasSeenTutorial(levelId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(SEEN_TUTORIALS_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return Array.isArray(list) && list.includes(levelId);
  } catch {
    return false;
  }
}

function markTutorialSeen(levelId: string) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(SEEN_TUTORIALS_KEY);
    const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
    if (!list.includes(levelId)) {
      list.push(levelId);
      window.localStorage.setItem(SEEN_TUTORIALS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage failures
  }
}

type MobileTab = 'editor' | 'tables' | 'result' | 'hints';

export function GamePlayPage() {
  const { levelSlug } = useParams();
  const navigate = useNavigate();

  const level = useMemo(
    () => LEVELS.find((l) => l.slug === levelSlug) ?? LEVELS[0],
    [levelSlug],
  );
  const chapter = useMemo(
    () => CHAPTERS.find((c) => c.id === level.chapterId) ?? CHAPTERS[0],
    [level],
  );
  const nextLevel = useMemo(
    () => LEVELS.find((l) => l.orderIndex === level.orderIndex + 1) ?? null,
    [level],
  );
  const tutorial = LEVEL_TUTORIALS[level.id];

  const progress = useGameStore((s) => s.progress[level.id]);
  const recordLevelCompletion = useGameStore((s) => s.recordLevelCompletion);

  const [showTutorial, setShowTutorial] = useState<boolean>(() => !hasSeenTutorial(level.id));
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');

  // SQL Console selalu dimulai dalam keadaan kosong agar pemain menulis SQL dari nol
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
  const [sceneState, setSceneState] = useState<BoundSceneState>(() =>
    createInitialSceneState(level.sceneConfig),
  );

  const [victoryOpen, setVictoryOpen] = useState(false);
  const [victoryMeta, setVictoryMeta] = useState<{
    stars: number;
    xpDelta: number;
    badges: string[];
  }>({ stars: 0, xpDelta: 0, badges: [] });

  useEffect(() => {
    setShowTutorial(!hasSeenTutorial(level.id));
    setMobileTab('editor');
    setSqlText('');
    setAttempts(0);
    setRevealedHints(0);
    setShowSolution(false);
    setResult(null);
    setGrading(null);
    setSyntaxError(null);
    setVictoryOpen(false);
    setSceneState(createInitialSceneState(level.sceneConfig));

    let active = true;
    setLoadingPreviews(true);
    const tableNames = level.schemaPreview.map((s) => s.tableName);
    sqlEngine
      .previewTables(level.setupSql, tableNames)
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
  }, [level]);

  const handleEnterRoom = () => {
    sfx.playStepForward();
    markTutorialSeen(level.id);
    setShowTutorial(false);
  };

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    sfx.playClick();
    setIsRunning(true);
    setSyntaxError(null);

    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    try {
      const { userResult, expectedResult } = await sqlEngine.runAndGrade(
        level.setupSql,
        sqlText,
        level.solutionSql,
      );

      const effectiveHints = showSolution ? Math.max(2, revealedHints) : revealedHints;
      const grade = gradeQueryResult({
        actual: userResult,
        expected: expectedResult,
        config: level.gradingConfig,
        visualMode: level.sceneConfig.visualMode,
        attempts: nextAttempt,
        hintsUsed: effectiveHints,
      });

      const bound = bindQueryToScene({
        scene: level.sceneConfig,
        result: userResult,
        grading: grade,
      });

      setResult(userResult);
      setGrading(grade);
      setSceneState(bound);

      if (grade.isCorrect) {
        sfx.playVictory();
        const saved = await recordLevelCompletion({
          levelId: level.id,
          sql: sqlText,
          stars: grade.starsEarned,
          baseXp: level.baseXp,
          attempts: nextAttempt,
          hintsUsed: effectiveHints,
        });
        setVictoryMeta({
          stars: grade.starsEarned,
          xpDelta: saved.xpDelta,
          badges: saved.newlyUnlockedBadges,
        });
        window.setTimeout(() => setVictoryOpen(true), 650);
      } else {
        if (bound.selectedEntityIds.length > 0) {
          sfx.playStepForward();
        }
        window.setTimeout(() => sfx.playError(), 120);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      sfx.playError();
      setSyntaxError(msg);
      setResult(null);
      setGrading(null);
      setSceneState(
        bindQueryToScene({
          scene: level.sceneConfig,
          result: null,
          grading: null,
          syntaxError: msg,
        }),
      );
    } finally {
      setIsRunning(false);
    }
  }, [attempts, isRunning, level, recordLevelCompletion, revealedHints, showSolution, sqlText]);

  const handleReset = useCallback(() => {
    sfx.playClick();
    setSqlText('');
    setResult(null);
    setGrading(null);
    setSyntaxError(null);
    setSceneState(createInitialSceneState(level.sceneConfig));
  }, [level]);

  const handleRevealHint = () => {
    sfx.playClick();
    if (revealedHints < level.hints.length) {
      setRevealedHints((h) => h + 1);
    }
  };

  if (showTutorial && tutorial) {
    return (
      <main>
        <div className="mx-auto max-w-4xl px-4 pt-4 sm:px-6">
          <Link
            to="/map"
            className="neo-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Peta
          </Link>
        </div>
        <TutorialBriefing
          chapter={chapter}
          level={level}
          tutorial={tutorial}
          onEnterRoom={handleEnterRoom}
        />
      </main>
    );
  }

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
            onClick={handleRevealHint}
            disabled={revealedHints >= level.hints.length}
            className="neo-btn-secondary min-h-[36px] px-3 py-1 font-mono text-xs font-black uppercase disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hint ({revealedHints}/{level.hints.length})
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
          {level.hints.slice(0, revealedHints).map((hint, idx) => (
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
            Contoh Solusi (Ketik ulang di console untuk berlatih)
          </div>
          <code className="block whitespace-pre-wrap font-mono text-xs text-[#f6f2e6]">
            {level.solutionSql}
          </code>
        </div>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-5">
      {/* Top Level Breadcrumb Bar */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5 sm:mb-4">
        <div className="flex items-center gap-2.5">
          <Link
            to="/map"
            aria-label="Kembali ke Peta Level"
            className="neo-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-black uppercase"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Peta</span>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-black text-[#6d28d9] uppercase dark:text-[#b8f229]">
              <span>{chapter.title}</span>
              <span>//</span>
              <span>LV.{level.orderIndex}</span>
            </div>
            <h1 className="font-display text-lg font-bold text-[var(--color-foreground)] uppercase sm:text-2xl">
              {level.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {tutorial && (
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setShowTutorial(true);
              }}
              className="neo-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-black uppercase"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Tutorial
            </button>
          )}
          <div className="neo-badge flex items-center gap-1 bg-[var(--color-card)] px-2.5 py-1.5 sm:px-3">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${
                  (progress?.stars ?? 0) >= s
                    ? 'fill-[#ff9f1c] text-[#141414] dark:text-[#ff9f1c]'
                    : 'fill-slate-200 text-slate-400 dark:fill-slate-700 dark:text-slate-600'
                }`}
                aria-hidden="true"
              />
            ))}
            <span className="ml-1 hidden font-mono text-xs font-black text-[var(--color-foreground)] sm:inline">
              +{level.baseXp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Mission Brief Banner */}
      <div className="neo-panel mb-4 flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-start gap-2.5">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#6d28d9] dark:text-[#b8f229] sm:h-5 sm:w-5" aria-hidden="true" />
          <div>
            <span className="font-mono text-[10px] font-black tracking-wider text-[#6d28d9] uppercase dark:text-[#b8f229]">
              TARGET MISI
            </span>
            <p className="text-xs font-bold text-[var(--color-foreground)] sm:text-sm">
              {level.missionBrief}
            </p>
          </div>
        </div>
        <div className="hidden flex-wrap gap-1.5 sm:flex">
          {level.topics.map((topic) => (
            <span
              key={topic}
              className="rounded border-2 border-[var(--color-border)] bg-[var(--color-card)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--color-foreground)] uppercase"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* RESPONSIVE SPLIT WORKSPACE */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <GameStage sceneConfig={level.sceneConfig} sceneState={sceneState} isRunning={isRunning} />

          <div className="hidden lg:block">
            <TableInspector
              schemas={level.schemaPreview}
              previews={tablePreviews}
              loading={loadingPreviews}
            />
          </div>
        </div>

        {/* MOBILE TAB BAR (< lg) WITH TAB PILL GLIDE */}
        <div className="lg:hidden">
          <div
            role="tablist"
            aria-label="Panel permainan seluler"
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
                      layoutId="mobile-play-tab-pill"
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
                  schemaPreview={level.schemaPreview}
                  helperChips={level.helperChips}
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
                schemas={level.schemaPreview}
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

        {/* DESKTOP RIGHT COLUMN (lg+) */}
        <div className="hidden flex-col gap-4 lg:col-span-5 lg:flex">
          <SqlEditor
            value={sqlText}
            onChange={setSqlText}
            onRun={handleRun}
            onReset={handleReset}
            isRunning={isRunning}
            schemaPreview={level.schemaPreview}
            helperChips={level.helperChips}
          />
          <ResultTable result={result} grading={grading} syntaxError={syntaxError} />
          {hintsCard}
        </div>
      </div>

      <VictoryModal
        open={victoryOpen}
        levelTitle={level.title}
        starsEarned={victoryMeta.stars}
        xpDelta={victoryMeta.xpDelta}
        explanationMd={level.explanationMd}
        newlyUnlockedBadges={victoryMeta.badges}
        hasNextLevel={Boolean(nextLevel)}
        onClose={() => setVictoryOpen(false)}
        onNextLevel={() => {
          setVictoryOpen(false);
          if (nextLevel) {
            navigate(`/play/${nextLevel.slug}`);
          } else {
            navigate('/map');
          }
        }}
      />
    </main>
  );
}
