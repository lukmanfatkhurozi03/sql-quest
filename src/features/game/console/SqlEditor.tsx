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
    <div className="neo-card flex flex-col overflow-hidden p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-xs border-2 border-[var(--color-border)] bg-[#b8f229]" aria-hidden="true" />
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
            Reset
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="neo-btn-accent inline-flex min-h-[40px] items-center gap-1.5 px-4 py-1.5 text-xs font-black uppercase disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {isRunning ? 'Running...' : 'Run SQL'}
          </button>
        </div>
      </div>

      {/* Helper keyword chips */}
      {helperChips.length > 0 && (
        <div className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-black text-[var(--color-muted-foreground)] uppercase">
            <Sparkles className="h-3 w-3 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
            Chip:
          </span>
          {helperChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => appendToken(chip, true)}
              className="shrink-0 cursor-pointer rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-1 font-mono text-[11px] font-bold text-[var(--color-foreground)] shadow-[2px_2px_0px_0px_var(--color-shadow)] transition active:translate-x-[1px] active:translate-y-[1px]"
            >
              + {chip}
            </button>
          ))}
        </div>
      )}

      {/* CodeMirror Editor */}
      <div className="overflow-hidden rounded-md border-3 border-[var(--color-border)]">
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
        <span className="shrink-0 font-mono text-[10px] font-black text-[var(--color-muted-foreground)] uppercase">
          Simbol:
        </span>
        {MOBILE_SYMBOLS.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => appendToken(sym, sym !== ',' && sym !== ';')}
            className="min-h-[34px] min-w-[36px] shrink-0 cursor-pointer rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-2 font-mono text-xs font-black text-[var(--color-foreground)] active:translate-y-[1px]"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}
