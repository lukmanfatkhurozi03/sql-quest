import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { PostgreSQL, sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { keymap } from '@codemirror/view';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import type { TableSchemaPreview } from '@/types/game';

interface SqlEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
  schemaPreview: TableSchemaPreview[];
  helperChips: string[];
}

const MOBILE_SYMBOLS = ['*', '=', '>', '<', '>=', "''", ',', ';'];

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

  const appendToken = (token: string, spaced = true) => {
    const trimmedEnd = value.trimEnd();
    const separator = !spaced || trimmedEnd.length === 0 || trimmedEnd.endsWith('\n') ? '' : ' ';
    onChange(`${trimmedEnd}${separator}${token}`);
  };

  return (
    <div className="clay-card flex flex-col overflow-hidden p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[var(--color-foreground)]">
            Konsol SQL
          </h2>
          <span className="hidden rounded-md bg-[var(--color-muted)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-muted-foreground)] sm:inline-block">
            Ctrl + Enter
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={isRunning}
            className="clay-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="clay-btn-accent inline-flex min-h-[40px] items-center gap-1.5 px-4 py-1.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {isRunning ? 'Menjalankan...' : 'Jalankan SQL'}
          </button>
        </div>
      </div>

      {/* Helper keyword chips — horizontally scrollable on small phones, wrap on desktop */}
      {helperChips.length > 0 && (
        <div className="no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[var(--color-muted-foreground)]">
            <Sparkles className="h-3 w-3 text-indigo-500" aria-hidden="true" />
            Chip:
          </span>
          {helperChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => appendToken(chip, true)}
              className="shrink-0 cursor-pointer rounded-lg border-2 border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-foreground)] transition hover:border-indigo-500 focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              + {chip}
            </button>
          ))}
        </div>
      )}

      {/* CodeMirror Editor */}
      <div className="overflow-hidden rounded-2xl border-3 border-indigo-950/90 shadow-inner dark:border-indigo-700/80">
        <CodeMirror
          value={value}
          height="156px"
          theme={oneDark}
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

      {/* Quick SQL Symbols bar for mobile touch keyboards */}
      <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pt-0.5 lg:hidden">
        <span className="shrink-0 text-[10px] font-bold text-[var(--color-muted-foreground)]">
          Simbol:
        </span>
        {MOBILE_SYMBOLS.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => appendToken(sym, sym !== ',' && sym !== ';')}
            className="min-h-[34px] min-w-[36px] shrink-0 cursor-pointer rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-2 font-mono text-xs font-bold text-[var(--color-foreground)] active:scale-95"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}
