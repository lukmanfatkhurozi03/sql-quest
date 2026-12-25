import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { PostgreSQL, sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { keymap } from '@codemirror/view';
import { Eye, Play, RotateCcw } from 'lucide-react';
import type { TableSchemaPreview } from '@/types/game';
import { Magnetic } from '@/components/motion/MagneticButton';

interface SqlEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
  schemaPreview: TableSchemaPreview[];
  helperChips: string[];
}

export function SqlEditor({
  value,
  onChange,
  onRun,
  onReset,
  isRunning,
  schemaPreview,
  helperChips,
}: SqlEditorProps) {
  const extensions = useMemo(() => {
    const schemaObj: Record<string, string[]> = {};
    for (const tbl of schemaPreview) {
      schemaObj[tbl.tableName] = tbl.columns.map((c) => c.name);
    }

    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRun();
          return true;
        },
      },
    ]);

    return [
      sql({
        dialect: PostgreSQL,
        schema: schemaObj,
        upperCaseKeywords: true,
      }),
      runShortcut,
    ];
  }, [schemaPreview, onRun]);

  return (
    <div className="neo-card flex flex-col overflow-hidden p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-xs border-2 border-[var(--color-border)] bg-[#b8f229]"
            aria-hidden="true"
          />
          <h2 className="font-display text-base font-bold text-[var(--color-foreground)] uppercase">
            SQL Console
          </h2>
          <span className="hidden rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--color-foreground)] sm:inline-block">
            CTRL+ENTER
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={isRunning}
            className="neo-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Bersihkan
          </button>
          <Magnetic strength={0.26} maxOffset={8}>
            <button
              type="button"
              onClick={onRun}
              disabled={isRunning}
              className="neo-btn-accent inline-flex min-h-[40px] items-center gap-1.5 px-4 py-1.5 text-xs font-black uppercase disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              {isRunning ? 'Running...' : 'Run SQL'}
            </button>
          </Magnetic>
        </div>
      </div>

      {/* Read-only visual keyword reference chips (hanya dilihat, tidak bisa disentuh/diklik) */}
      {helperChips.length > 0 && (
        <div
          aria-label="Referensi kata kunci SQL (hanya untuk dilihat)"
          className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        >
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-black text-[var(--color-muted-foreground)] uppercase">
            <Eye className="h-3 w-3 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
            Referensi:
          </span>
          {helperChips.map((chip) => (
            <span
              key={chip}
              aria-hidden="false"
              className="pointer-events-none shrink-0 select-none rounded border-2 border-dashed border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-foreground)] opacity-90"
            >
              {chip}
            </span>
          ))}
        </div>
      )}

      {/* CodeMirror Editor — starts completely blank with visual placeholder */}
      <div className="overflow-hidden rounded-md border-3 border-[var(--color-border)]">
        <CodeMirror
          value={value}
          height="168px"
          theme={oneDark}
          placeholder="Tulis query SQL kamu dari awal di sini... (contoh: SELECT ...)"
          extensions={extensions}
          onChange={onChange}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            autocompletion: true,
            bracketMatching: true,
            foldGutter: false,
          }}
        />
      </div>
    </div>
  );
}
