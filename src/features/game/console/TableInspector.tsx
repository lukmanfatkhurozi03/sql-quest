import { useState } from 'react';
import { motion } from 'motion/react';
import { Database, KeyRound, Table2 } from 'lucide-react';
import type { QueryResultData, TableSchemaPreview } from '@/types/game';

interface TableInspectorProps {
  schemas: TableSchemaPreview[];
  previews: Record<string, QueryResultData>;
  loading: boolean;
}

export function TableInspector({ schemas, previews, loading }: TableInspectorProps) {
  const [activeTable, setActiveTable] = useState(schemas[0]?.tableName ?? '');
  const currentSchema = schemas.find((s) => s.tableName === activeTable) ?? schemas[0];
  const preview = currentSchema ? previews[currentSchema.tableName] : undefined;

  if (!currentSchema) return null;

  return (
    <div className="neo-card p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[var(--color-foreground)] uppercase">
            Data & Skema Tabel
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih tabel database">
          {schemas.map((tbl) => {
            const active = tbl.tableName === currentSchema.tableName;
            return (
              <button
                key={tbl.tableName}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTable(tbl.tableName)}
                className={`relative cursor-pointer inline-flex min-h-[34px] items-center gap-1 rounded px-2.5 py-1 font-mono text-xs font-black transition-colors ${
                  active
                    ? 'text-white'
                    : 'border-2 border-[var(--color-border)] bg-[var(--color-panel)] text-[var(--color-foreground)] hover:bg-[var(--color-muted)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="table-inspector-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded border-2 border-[var(--color-border)] bg-[#6d28d9] shadow-[2px_2px_0px_0px_var(--color-shadow)]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1">
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {tbl.tableName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-2.5 text-xs font-semibold text-[var(--color-muted-foreground)]">
        {currentSchema.description}
      </p>

      {/* Column pills */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {currentSchema.columns.map((col) => (
          <span
            key={col.name}
            className="inline-flex items-center gap-1 rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-foreground)]"
          >
            {col.key && (
              <span className="inline-flex items-center gap-0.5 rounded bg-[#ff9f1c] px-1 text-[10px] font-black text-[#141414]">
                <KeyRound className="h-2.5 w-2.5" aria-hidden="true" />
                {col.key}
              </span>
            )}
            <span>{col.name}</span>
            <span className="text-[10px] font-normal opacity-75">{col.type}</span>
          </span>
        ))}
      </div>

      {loading ? (
        <div className="rounded border-2 border-dashed border-[var(--color-border)] bg-[var(--color-panel)] py-6 text-center font-mono text-xs font-bold text-[var(--color-foreground)]">
          MEMUAT TABEL PGLITE...
        </div>
      ) : preview ? (
        <div
          tabIndex={0}
          role="region"
          aria-label={`Isi tabel ${currentSchema.tableName}`}
          className="sql-table-wrapper rounded border-2.5 border-[var(--color-border)] bg-[var(--color-card)] focus-visible:outline-2 focus-visible:outline-[#6d28d9]"
        >
          <table className="text-left font-mono text-xs">
            <thead className="bg-[#141414] text-[#f6f2e6]">
              <tr>
                {preview.columns.map((col) => (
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
              {preview.rows.map((row, idx) => (
                <tr key={idx} className="even:bg-[var(--color-panel)]/75">
                  {preview.columns.map((col) => (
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
      ) : null}
    </div>
  );
}
