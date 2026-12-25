import { AlertCircle, CheckCircle2, Clock, Rows3 } from 'lucide-react';
import type { GradingResult, QueryResultData } from '@/types/game';

interface ResultTableProps {
  result: QueryResultData | null;
  grading: GradingResult | null;
  syntaxError: string | null;
}

export function ResultTable({ result, grading, syntaxError }: ResultTableProps) {
  return (
    <div className="clay-card p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-[var(--color-foreground)]">
          Output Query SQL
        </h2>
        {result && (
          <div className="flex items-center gap-3 text-xs font-semibold text-[var(--color-muted-foreground)]">
            <span className="inline-flex items-center gap-1">
              <Rows3 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              {result.rowCount} baris
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              {result.executionTimeMs} ms
            </span>
          </div>
        )}
      </div>

      {syntaxError && (
        <div
          role="alert"
          className="rounded-xl border-2 border-red-300 bg-red-50 p-3 text-xs text-red-900 dark:border-red-700/80 dark:bg-red-950/60 dark:text-red-100"
        >
          <div className="flex items-center gap-1.5 font-bold">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
            <span>Error PostgreSQL</span>
          </div>
          <pre className="mt-1.5 whitespace-pre-wrap font-mono text-[11px] text-red-800 dark:text-red-200">
            {syntaxError}
          </pre>
        </div>
      )}

      {!syntaxError && grading && (
        <div
          className={`mb-3 rounded-xl border-2 px-3 py-2 text-xs font-semibold ${
            grading.isCorrect
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-100'
              : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-100'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {grading.isCorrect ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            )}
            <span>{grading.summary}</span>
          </div>
          {grading.details && <p className="mt-1 font-normal opacity-90">{grading.details}</p>}
        </div>
      )}

      {!syntaxError && result ? (
        result.rows.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-panel)] py-6 text-center text-xs font-semibold text-[var(--color-muted-foreground)]">
            Query berjalan sukses, namun menghasilkan 0 baris.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel hasil eksekusi SQL"
            className="sql-table-wrapper rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-card)] focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <table className="text-left font-mono text-xs">
              <thead className="bg-[var(--color-muted)] text-[var(--color-foreground)]">
                <tr>
                  {result.columns.map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="whitespace-nowrap border-b-2 border-[var(--color-border)] px-3 py-2 font-bold"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, idx) => (
                  <tr key={idx} className="even:bg-[var(--color-panel)]/70">
                    {result.columns.map((col) => (
                      <td
                        key={col}
                        className="whitespace-nowrap border-b border-[var(--color-border)]/60 px-3 py-1.5 text-[var(--color-foreground)]"
                      >
                        {row[col] === null || row[col] === undefined ? (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            NULL
                          </span>
                        ) : (
                          String(row[col])
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        !syntaxError && (
          <div className="rounded-xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-panel)] py-6 text-center text-xs font-medium text-[var(--color-muted-foreground)]">
            Hasil tabel query SQL akan muncul di sini setelah kamu menekan{' '}
            <strong>Jalankan SQL</strong>.
          </div>
        )
      )}
    </div>
  );
}
