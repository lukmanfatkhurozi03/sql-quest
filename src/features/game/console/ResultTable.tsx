import { AlertCircle, CheckCircle2, Clock, Rows3 } from 'lucide-react';
import type { GradingResult, QueryResultData } from '@/types/game';

interface ResultTableProps {
  result: QueryResultData | null;
  grading: GradingResult | null;
  syntaxError: string | null;
}

export function ResultTable({ result, grading, syntaxError }: ResultTableProps) {
  return (
    <div className="neo-card p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-[var(--color-foreground)] uppercase">
          Output Query
        </h2>
        {result && (
          <div className="flex items-center gap-3 font-mono text-xs font-bold text-[var(--color-muted-foreground)]">
            <span className="inline-flex items-center gap-1">
              <Rows3 className="h-3.5 w-3.5 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
              {result.rowCount} rows
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
              {result.executionTimeMs}ms
            </span>
          </div>
        )}
      </div>

      {syntaxError && (
        <div
          role="alert"
          className="rounded border-2.5 border-[var(--color-border)] bg-[#ffe4ea] p-3 text-xs text-[#141414] dark:bg-[#3a1622] dark:text-[#f6f2e6]"
        >
          <div className="flex items-center gap-1.5 font-mono font-black uppercase">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#ff5e7e]" aria-hidden="true" />
            <span>PostgreSQL Error</span>
          </div>
          <pre className="mt-1.5 whitespace-pre-wrap font-mono text-[11px] font-semibold">
            {syntaxError}
          </pre>
        </div>
      )}

      {!syntaxError && grading && (
        <div
          className={`mb-3 rounded border-2.5 border-[var(--color-border)] px-3 py-2 text-xs font-bold ${
            grading.isCorrect
              ? 'bg-[#e8fcd9] text-[#141414] dark:bg-[#193022] dark:text-[#f6f2e6]'
              : 'bg-[#fff7d6] text-[#141414] dark:bg-[#2a2614] dark:text-[#f6f2e6]'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {grading.isCorrect ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#b8f229]" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#ff9f1c]" aria-hidden="true" />
            )}
            <span>{grading.summary}</span>
          </div>
          {grading.details && <p className="mt-1 font-medium opacity-90">{grading.details}</p>}
        </div>
      )}

      {!syntaxError && result ? (
        result.rows.length === 0 ? (
          <div className="rounded border-2 border-dashed border-[var(--color-border)] bg-[var(--color-panel)] py-6 text-center font-mono text-xs font-bold text-[var(--color-muted-foreground)]">
            0 BARIS DIKEMBALIKAN.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Tabel hasil eksekusi SQL"
            className="sql-table-wrapper rounded border-2.5 border-[var(--color-border)] bg-[var(--color-card)] focus-visible:outline-2 focus-visible:outline-[#6d28d9]"
          >
            <table className="text-left font-mono text-xs">
              <thead className="bg-[#141414] text-[#f6f2e6]">
                <tr>
                  {result.columns.map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="whitespace-nowrap border-b-2 border-[var(--color-border)] px-3 py-2 font-black"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, idx) => (
                  <tr key={idx} className="even:bg-[var(--color-panel)]/75">
                    {result.columns.map((col) => (
                      <td
                        key={col}
                        className="whitespace-nowrap border-b border-[var(--color-border)]/35 px-3 py-1.5 font-medium text-[var(--color-foreground)]"
                      >
                        {row[col] === null || row[col] === undefined ? (
                          <span className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-1.5 py-0.5 text-[10px] font-black">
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
          <div className="rounded border-2 border-dashed border-[var(--color-border)] bg-[var(--color-panel)] py-6 text-center font-mono text-xs font-bold text-[var(--color-muted-foreground)]">
            TEKAN &ldquo;RUN SQL&rdquo; UNTUK MELIHAT HASIL TABEL.
          </div>
        )
      )}
    </div>
  );
}
