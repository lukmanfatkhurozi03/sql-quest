import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, BookOpen, Eye, Lightbulb, Star } from 'lucide-react';
import { CHAPTERS, LEVELS } from '@/data/curriculum';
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

  const progress = useGameStore((s) => s.progress[level.id]);
  const recordLevelCompletion = useGameStore((s) => s.recordLevelCompletion);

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

  return (
    <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      {/* Top Level Breadcrumb Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/map"
            className="clay-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Peta Level
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-700">
              <span>{chapter.title}</span>
              <span>•</span>
              <span>Level {level.orderIndex}</span>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 uppercase text-[10px]">
                {level.difficulty}
              </span>
            </div>
            <h1 className="font-display text-xl font-extrabold text-indigo-950 sm:text-2xl">
              {level.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-2xl border-2 border-indigo-200 bg-white px-3 py-1.5 shadow-xs">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${
                  (progress?.stars ?? 0) >= s
                    ? 'fill-amber-400 text-amber-500'
                    : 'fill-slate-200 text-slate-300'
                }`}
                aria-hidden="true"
              />
            ))}
            <span className="ml-1 text-xs font-bold text-indigo-950">+{level.baseXp} XP</span>
          </div>
        </div>
      </div>

      {/* Mission Brief Banner */}
      <div className="clay-panel mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-start gap-2.5">
          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <div>
            <span className="text-[11px] font-extrabold tracking-wide text-indigo-600 uppercase">
              Target Misi
            </span>
            <p className="text-sm font-semibold text-indigo-950">{level.missionBrief}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {level.topics.map((topic) => (
            <span
              key={topic}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-indigo-800"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Main Responsive Split Layout: Left Stage + Inspector | Right SQL Console + Output */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <GameStage sceneConfig={level.sceneConfig} sceneState={sceneState} isRunning={isRunning} />
          <TableInspector
            schemas={level.schemaPreview}
            previews={tablePreviews}
            loading={loadingPreviews}
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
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

          {/* Hints & Solution Helper Card */}
          <div className="clay-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-display text-sm font-bold text-indigo-950">
                <Lightbulb className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>Bantuan & Petunjuk</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRevealHint}
                  disabled={revealedHints >= level.hints.length}
                  className="clay-btn-secondary px-3 py-1 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Buka Hint ({revealedHints}/{level.hints.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setShowSolution((v) => !v);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-xl border-2 border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800 transition hover:bg-indigo-100"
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
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950"
                  >
                    <strong>Hint {idx + 1}:</strong> {hint}
                  </li>
                ))}
              </ul>
            )}

            {showSolution && (
              <div className="mt-3 rounded-xl border-2 border-indigo-200 bg-slate-900 p-3">
                <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-indigo-300">
                  <span>Contoh Solusi</span>
                  <button
                    type="button"
                    onClick={() => setSqlText(level.solutionSql)}
                    className="cursor-pointer rounded bg-indigo-600 px-2 py-0.5 text-white hover:bg-indigo-500"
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
