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

  const appendChip = (chip: string) => {
    const trimmedEnd = value.trimEnd();
    const separator = trimmedEnd.length === 0 || trimmedEnd.endsWith('\n') ? '' : ' ';
    onChange(`${trimmedEnd}${separator}${chip}`);
  };

  return (
    <div className="clay-card flex flex-col overflow-hidden p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-indigo-950">Konsol SQL (PostgreSQL)</h2>
          <span className="hidden rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-800 sm:inline-block">
            Ctrl + Enter
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={isRunning}
            className="clay-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="clay-btn-accent inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {isRunning ? 'Menjalankan...' : 'Jalankan SQL'}
          </button>
        </div>
      </div>

      {/* Helper keyword chips for fast playful input */}
      {helperChips.length > 0 && (
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
            <Sparkles className="h-3 w-3 text-indigo-500" aria-hidden="true" />
            Chip Cepat:
          </span>
          {helperChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => appendChip(chip)}
              className="cursor-pointer rounded-lg border-2 border-indigo-200 bg-indigo-50/80 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-900 transition hover:border-indigo-400 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              + {chip}
            </button>
          ))}
        </div>
      )}

      {/* CodeMirror Editor */}
      <div className="overflow-hidden rounded-2xl border-3 border-indigo-950/90 shadow-inner">
        <CodeMirror
          value={value}
          height="168px"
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
    </div>
  );
}
