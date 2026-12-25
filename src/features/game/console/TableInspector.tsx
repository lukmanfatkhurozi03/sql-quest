import { useState } from 'react';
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
    <div className="clay-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-indigo-950">Data & Skema Tabel</h2>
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
                className={`cursor-pointer inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1 font-mono text-xs font-bold transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                {tbl.tableName}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-2.5 text-xs font-medium text-slate-600">{currentSchema.description}</p>

      {/* Column pills */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {currentSchema.columns.map((col) => (
          <span
            key={col.name}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-950"
          >
            {col.key && (
              <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-bold text-amber-900">
                <KeyRound className="h-2.5 w-2.5" aria-hidden="true" />
                {col.key}
              </span>
            )}
            <span>{col.name}</span>
            <span className="text-[10px] font-normal text-slate-500">{col.type}</span>
          </span>
        ))}
      </div>

      {/* Live table rows */}
      {loading ? (
        <div className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 py-6 text-center text-xs font-semibold text-indigo-700">
          Menyiapkan isi tabel di PGlite...
        </div>
      ) : preview ? (
        <div
          tabIndex={0}
          role="region"
          aria-label={`Isi tabel ${currentSchema.tableName}`}
          className="sql-table-wrapper rounded-xl border-2 border-indigo-200 bg-white focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <table className="text-left font-mono text-xs">
            <thead className="bg-indigo-100/95 text-indigo-950">
              <tr>
                {preview.columns.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="whitespace-nowrap border-b-2 border-indigo-200 px-3 py-2 font-bold"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.rows.map((row, idx) => (
                <tr key={idx} className="even:bg-indigo-50/40 hover:bg-indigo-50/80">
                  {preview.columns.map((col) => (
                    <td
                      key={col}
                      className="whitespace-nowrap border-b border-indigo-100 px-3 py-1.5 text-slate-800"
                    >
                      {row[col] === null || row[col] === undefined ? (
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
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
