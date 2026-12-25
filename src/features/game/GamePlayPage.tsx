import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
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

  // Pre-room tutorial state: shown automatically before entering a level the first time
  const [showTutorial, setShowTutorial] = useState<boolean>(() => !hasSeenTutorial(level.id));
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');

  const [sqlText, setSqlText] = useState(level.starterSql);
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

  // Reset level state whenever level changes
  useEffect(() => {
    const savedBestSql = useGameStore.getState().progress[level.id]?.bestSql;
    setShowTutorial(!hasSeenTutorial(level.id));
    setMobileTab('editor');
    setSqlText(savedBestSql || level.starterSql);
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
    setSqlText(level.starterSql);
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

  // Show Pre-Room Tutorial Briefing BEFORE entering the room
  if (showTutorial && tutorial) {
    return (
      <main>
        <div className="mx-auto max-w-4xl px-4 pt-4 sm:px-6">
          <Link
            to="/map"
            className="clay-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Peta Level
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
    <div className="clay-card p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[var(--color-foreground)]">
          <Lightbulb className="h-4 w-4 text-amber-500" aria-hidden="true" />
          <span>Bantuan & Petunjuk</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRevealHint}
            disabled={revealedHints >= level.hints.length}
            className="clay-btn-secondary min-h-[36px] px-3 py-1 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buka Hint ({revealedHints}/{level.hints.length})
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setShowSolution((v) => !v);
            }}
            className="cursor-pointer inline-flex min-h-[36px] items-center gap-1 rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 text-xs font-bold text-[var(--color-foreground)] transition hover:border-indigo-400"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {showSolution ? 'Tutup Solusi' : 'Intip Solusi'}
          </button>
        </div>
      </div>

      {revealedHints > 0 && (
        <ul className="mt-3 space-y-1.5">
          {level.hints.slice(0, revealedHints).map((hint, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950 dark:border-amber-700/80 dark:bg-amber-950/50 dark:text-amber-100"
            >
              <strong>Hint {idx + 1}:</strong> {hint}
            </li>
          ))}
        </ul>
      )}

      {showSolution && (
        <div className="mt-3 rounded-xl border-2 border-indigo-400/60 bg-slate-950 p-3">
          <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-indigo-300">
            <span>Contoh Solusi</span>
            <button
              type="button"
              onClick={() => {
                setSqlText(level.solutionSql);
                setMobileTab('editor');
              }}
              className="cursor-pointer rounded-lg bg-indigo-600 px-2.5 py-1 text-white hover:bg-indigo-500"
            >
              Salin ke Editor
            </button>
          </div>
          <code className="block whitespace-pre-wrap font-mono text-xs text-emerald-300">
            {level.solutionSql}
          </code>
        </div>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-5">
      {/* Top Level Breadcrumb Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 sm:mb-4">
        <div className="flex items-center gap-2.5">
          <Link
            to="/map"
            aria-label="Kembali ke Peta Level"
            className="clay-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Peta Level</span>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-300 sm:text-xs">
              <span>{chapter.title}</span>
              <span>•</span>
              <span>Lv.{level.orderIndex}</span>
            </div>
            <h1 className="font-display text-lg font-extrabold text-[var(--color-foreground)] sm:text-2xl">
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
              className="clay-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold"
            >
              <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
              Tutorial
            </button>
          )}
          <div className="flex items-center gap-1 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-1.5 shadow-xs sm:px-3">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${
                  (progress?.stars ?? 0) >= s
                    ? 'fill-amber-400 text-amber-500'
                    : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'
                }`}
                aria-hidden="true"
              />
            ))}
            <span className="ml-1 hidden text-xs font-bold text-[var(--color-foreground)] sm:inline">
              +{level.baseXp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Mission Brief Banner */}
      <div className="clay-panel mb-3.5 flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:mb-4 sm:px-4 sm:py-3">
        <div className="flex items-start gap-2">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 sm:h-5 sm:w-5" aria-hidden="true" />
          <div>
            <span className="text-[10px] font-extrabold tracking-wide text-indigo-600 uppercase dark:text-indigo-300 sm:text-[11px]">
              Target Misi
            </span>
            <p className="text-xs font-semibold text-[var(--color-foreground)] sm:text-sm">
              {level.missionBrief}
            </p>
          </div>
        </div>
        <div className="hidden flex-wrap gap-1.5 sm:flex">
          {level.topics.map((topic) => (
            <span
              key={topic}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* DESKTOP & MOBILE RESPONSIVE WORKSPACE */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Game Stage ALWAYS visible at top on mobile & left on desktop */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <GameStage sceneConfig={level.sceneConfig} sceneState={sceneState} isRunning={isRunning} />

          {/* Desktop-only TableInspector under GameStage */}
          <div className="hidden lg:block">
            <TableInspector
              schemas={level.schemaPreview}
              previews={tablePreviews}
              loading={loadingPreviews}
            />
          </div>
        </div>

        {/* MOBILE TAB BAR (< lg) for effortless thumb switching */}
        <div className="lg:hidden">
          <div
            role="tablist"
            aria-label="Panel permainan seluler"
            className="grid grid-cols-4 gap-1.5 rounded-2xl border-2.5 border-[var(--color-border)] bg-[var(--color-card)] p-1.5 shadow-sm"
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
                  className={`relative flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-xl text-xs font-extrabold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {hasBadge && !active && (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        syntaxError ? 'bg-red-500' : grading?.isCorrect ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                  )}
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
                    className="rounded-xl border-2 border-red-400 bg-red-50 p-3 font-mono text-xs text-red-900 dark:border-red-700 dark:bg-red-950/60 dark:text-red-100"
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
