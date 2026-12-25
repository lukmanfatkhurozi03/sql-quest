import { PGlite } from '@electric-sql/pglite';
import type { QueryResultData } from '@/types/game';

const MAX_ROWS = 500;

let sharedDbPromise: Promise<PGlite> | null = null;

function getDb(): Promise<PGlite> {
  if (!sharedDbPromise) {
    sharedDbPromise = PGlite.create();
  }
  return sharedDbPromise;
}

type WorkerRequest =
  | {
      id: number;
      type: 'run_and_grade';
      setupSql: string;
      userSql: string;
      solutionSql: string;
    }
  | {
      id: number;
      type: 'preview_tables';
      setupSql: string;
      tableNames: string[];
    };

function serializeValue(val: unknown): unknown {
  if (typeof val === 'bigint') {
    const asNum = Number(val);
    return Number.isSafeInteger(asNum) ? asNum : val.toString();
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  return val;
}

async function resetSandboxAndSeed(db: PGlite, setupSql: string) {
  await db.exec(`
    DROP SCHEMA IF EXISTS quest_sandbox CASCADE;
    CREATE SCHEMA quest_sandbox;
    SET search_path TO quest_sandbox;
  `);
  await db.exec(setupSql);
}

async function runIsolatedQuery(
  db: PGlite,
  setupSql: string,
  querySql: string,
): Promise<QueryResultData> {
  await resetSandboxAndSeed(db, setupSql);
  const start = performance.now();
  const res = await db.query<Record<string, unknown>>(querySql);
  const elapsed = Math.max(1, Math.round(performance.now() - start));

  const columns = res.fields.map((f) => f.name);
  const totalCount = res.rows.length;
  const truncated = totalCount > MAX_ROWS;
  const sliced = truncated ? res.rows.slice(0, MAX_ROWS) : res.rows;
  const rows = sliced.map((row) => {
    const clean: Record<string, unknown> = {};
    for (const col of columns) {
      clean[col] = serializeValue(row[col]);
    }
    return clean;
  });

  return {
    columns,
    rows,
    rowCount: totalCount,
    truncated,
    executionTimeMs: elapsed,
  };
}

// Serialize operations so concurrent messages don't collide on quest_sandbox
let queue: Promise<void> = Promise.resolve();

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  queue = queue.then(async () => {
    try {
      const db = await getDb();

      if (msg.type === 'preview_tables') {
        await resetSandboxAndSeed(db, msg.setupSql);
        const previews: Record<string, QueryResultData> = {};
        for (const tableName of msg.tableNames) {
          if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) continue;
          const res = await db.query<Record<string, unknown>>(
            `SELECT * FROM "${tableName}" LIMIT 25;`,
          );
          const columns = res.fields.map((f) => f.name);
          const rows = res.rows.map((row) => {
            const clean: Record<string, unknown> = {};
            for (const col of columns) {
              clean[col] = serializeValue(row[col]);
            }
            return clean;
          });
          previews[tableName] = {
            columns,
            rows,
            rowCount: rows.length,
            truncated: false,
            executionTimeMs: 1,
          };
        }
        self.postMessage({ id: msg.id, ok: true, previews });
        return;
      }

      if (msg.type === 'run_and_grade') {
        const trimmed = msg.userSql.trim();
        if (!trimmed) {
          self.postMessage({
            id: msg.id,
            ok: false,
            error: 'Editor SQL masih kosong. Tulis perintah SELECT terlebih dahulu!',
          });
          return;
        }

        const userResult = await runIsolatedQuery(db, msg.setupSql, trimmed);
        const expectedResult = await runIsolatedQuery(db, msg.setupSql, msg.solutionSql);

        self.postMessage({
          id: msg.id,
          ok: true,
          userResult,
          expectedResult,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      self.postMessage({ id: msg.id, ok: false, error: message });
    }
  });
};
