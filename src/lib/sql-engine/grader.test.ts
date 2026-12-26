import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { LEVELS } from '@/data/curriculum';
import { JOB_CONTRACTS } from '@/data/jobs';
import { LEVEL_TUTORIALS } from '@/data/tutorials';
import { calculateStars, gradeQueryResult } from './grader';
import { bindQueryToScene } from './scene-binder';
import type { QueryResultData } from '@/types/game';

let db: PGlite;

async function runSqlDirect(setupSql: string, querySql: string): Promise<QueryResultData> {
  await db.exec(`
    DROP SCHEMA IF EXISTS quest_test CASCADE;
    CREATE SCHEMA quest_test;
    SET search_path TO quest_test;
  `);
  await db.exec(setupSql);
  const res = await db.query<Record<string, unknown>>(querySql);
  const columns = res.fields.map((f) => f.name);
  const rows = res.rows.map((row) => {
    const clean: Record<string, unknown> = {};
    for (const col of columns) {
      const val = row[col];
      clean[col] = typeof val === 'bigint' ? Number(val) : val;
    }
    return clean;
  });
  return {
    columns,
    rows,
    rowCount: rows.length,
    truncated: false,
    executionTimeMs: 1,
  };
}

describe('SQL Quest Grader & Scene Binder', () => {
  beforeAll(async () => {
    db = await PGlite.create();
  }, 30000);

  afterAll(async () => {
    await db?.close();
  });

  it('calculates 1-3 stars accurately based on attempts and hints', () => {
    expect(calculateStars(1, 0)).toBe(3);
    expect(calculateStars(2, 0)).toBe(3);
    expect(calculateStars(3, 0)).toBe(2);
    expect(calculateStars(2, 1)).toBe(2);
    expect(calculateStars(4, 2)).toBe(1);
  });

  it('provides varied character counts (5 to 15) and a distinct tutorial for all 36 levels', () => {
    expect(LEVELS).toHaveLength(36);
    const counts = new Set<number>();
    for (const level of LEVELS) {
      const entityCount = level.sceneConfig.entities.length;
      expect(entityCount).toBeGreaterThanOrEqual(5);
      expect(entityCount).toBeLessThanOrEqual(15);
      counts.add(entityCount);

      const tut = LEVEL_TUTORIALS[level.id];
      expect(tut, `Missing tutorial for ${level.id}`).toBeDefined();
      expect(tut.exampleSql.length).toBeGreaterThan(10);
      expect(tut.inputTable.rows.length).toBeGreaterThan(0);
      expect(tut.outputTable.rows.length).toBeGreaterThan(0);
    }
    expect(counts.size).toBeGreaterThanOrEqual(4);
  });

  it('triggers too_many_rows and moves all 5 students forward when WHERE is omitted', async () => {
    const levelWhere = LEVELS.find((l) => l.slug === 'ch1-panggil-juara')!;
    const actual = await runSqlDirect(levelWhere.setupSql, 'SELECT name FROM students;');
    const expected = await runSqlDirect(levelWhere.setupSql, levelWhere.solutionSql);

    const grading = gradeQueryResult({
      actual,
      expected,
      config: levelWhere.gradingConfig,
      visualMode: levelWhere.sceneConfig.visualMode,
      attempts: 1,
      hintsUsed: 0,
    });

    expect(grading.isCorrect).toBe(false);
    expect(grading.feedbackType).toBe('too_many_rows');

    const sceneState = bindQueryToScene({
      scene: levelWhere.sceneConfig,
      result: actual,
      grading,
    });
    expect(sceneState.selectedEntityIds).toHaveLength(5);
    expect(sceneState.expression).toBe('confused');
  });

  it('validates ALL 36 curriculum levels setupSql + solutionSql on PGlite', async () => {
    for (const level of LEVELS) {
      const actual = await runSqlDirect(level.setupSql, level.solutionSql);
      const grading = gradeQueryResult({
        actual,
        expected: actual,
        config: level.gradingConfig,
        visualMode: level.sceneConfig.visualMode,
        attempts: 1,
        hintsUsed: 0,
      });

      expect(grading.isCorrect, `Level ${level.slug} failed grading`).toBe(true);
      expect(grading.starsEarned).toBe(3);

      const bound = bindQueryToScene({
        scene: level.sceneConfig,
        result: actual,
        grading,
      });
      expect(bound.expression).toBe('happy');
      if (level.sceneConfig.visualMode === 'highlight_entities') {
        expect(
          bound.selectedEntityIds.length,
          `Level ${level.slug} highlighted 0 entities`,
        ).toBeGreaterThan(0);
      } else if (level.sceneConfig.visualMode === 'podium_rank') {
        expect(bound.podiumOrder.length, `Level ${level.slug} podium empty`).toBe(3);
      } else if (level.sceneConfig.visualMode === 'scoreboard_metric') {
        expect(
          bound.scoreboardEntries.length,
          `Level ${level.slug} scoreboard empty`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('validates ALL 18 Job Board client tickets (6 organizations) on PGlite', async () => {
    expect(JOB_CONTRACTS).toHaveLength(6);
    let totalTickets = 0;
    for (const job of JOB_CONTRACTS) {
      for (const ticket of job.tickets) {
        totalTickets++;
        const actual = await runSqlDirect(job.setupSql, ticket.solutionSql);
        const grading = gradeQueryResult({
          actual,
          expected: actual,
          config: ticket.gradingConfig,
          visualMode: 'scoreboard_metric',
          attempts: 1,
          hintsUsed: 0,
        });
        expect(grading.isCorrect, `Job ticket ${ticket.id} failed grading`).toBe(true);
        expect(actual.rows.length, `Job ticket ${ticket.id} returned 0 rows`).toBeGreaterThan(0);
      }
    }
    expect(totalTickets).toBe(18);
  });
});
