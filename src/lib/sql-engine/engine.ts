import type { QueryResultData } from '@/types/game';

const TIMEOUT_MS = 5000;

interface RunAndGradeResponse {
  userResult: QueryResultData;
  expectedResult: QueryResultData;
}

class SqlSandboxEngine {
  private worker: Worker | null = null;
  private reqId = 0;

  private getWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./pglite.worker.ts', import.meta.url), {
        type: 'module',
      });
    }
    return this.worker;
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  private postWithTimeout<T>(payload: Record<string, unknown>, timeoutMs = TIMEOUT_MS): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const worker = this.getWorker();
      const id = ++this.reqId;

      const timer = window.setTimeout(() => {
        this.resetWorker();
        reject(
          new Error(
            'Query melebihi batas waktu 5 detik! Periksa apakah ada CROSS JOIN atau perulangan tak terbatas.',
          ),
        );
      }, timeoutMs);

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.id !== id) return;
        window.clearTimeout(timer);
        worker.removeEventListener('message', handleMessage);
        worker.removeEventListener('error', handleError);

        if (event.data.ok) {
          resolve(event.data as T);
        } else {
          reject(new Error(event.data.error || 'Terjadi kesalahan saat mengeksekusi SQL.'));
        }
      };

      const handleError = (err: ErrorEvent) => {
        window.clearTimeout(timer);
        worker.removeEventListener('message', handleMessage);
        worker.removeEventListener('error', handleError);
        this.resetWorker();
        reject(new Error(err.message || 'Worker SQL mengalami gangguan.'));
      };

      worker.addEventListener('message', handleMessage);
      worker.addEventListener('error', handleError);
      worker.postMessage({ id, ...payload });
    });
  }

  async runAndGrade(
    setupSql: string,
    userSql: string,
    solutionSql: string,
  ): Promise<RunAndGradeResponse> {
    return this.postWithTimeout<RunAndGradeResponse>({
      type: 'run_and_grade',
      setupSql,
      userSql,
      solutionSql,
    });
  }

  async previewTables(
    setupSql: string,
    tableNames: string[],
  ): Promise<Record<string, QueryResultData>> {
    const res = await this.postWithTimeout<{ previews: Record<string, QueryResultData> }>(
      {
        type: 'preview_tables',
        setupSql,
        tableNames,
      },
      10000,
    );
    return res.previews;
  }
}

export const sqlEngine = new SqlSandboxEngine();
