import type {
  FeedbackType,
  GradingConfig,
  GradingResult,
  QueryResultData,
  VisualMode,
} from '@/types/game';

function normalizeCell(val: unknown): string | number | boolean | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : String(val);
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed !== '' && !Number.isNaN(Number(trimmed))) {
      return Number(trimmed);
    }
    return trimmed;
  }
  return JSON.stringify(val);
}

function cellsEqual(a: unknown, b: unknown, floatTolerance: number): boolean {
  const na = normalizeCell(a);
  const nb = normalizeCell(b);
  if (na === null && nb === null) return true;
  if (na === null || nb === null) return false;
  if (typeof na === 'number' && typeof nb === 'number') {
    return Math.abs(na - nb) <= floatTolerance;
  }
  return String(na) === String(nb);
}

function rowToTuple(row: Record<string, unknown>, columns: string[]): unknown[] {
  return columns.map((col) => row[col]);
}

function tupleSortKey(tuple: unknown[]): string {
  return tuple
    .map((v) => {
      const n = normalizeCell(v);
      if (n === null) return 'NULL';
      if (typeof n === 'number') return `N:${n.toFixed(4)}`;
      return `S:${String(n)}`;
    })
    .join('|');
}

export function calculateStars(attempts: number, hintsUsed: number): number {
  if (attempts <= 2 && hintsUsed === 0) return 3;
  if (attempts <= 3 && hintsUsed <= 1) return 2;
  return 1;
}

export function gradeQueryResult(params: {
  actual: QueryResultData;
  expected: QueryResultData;
  config: GradingConfig;
  visualMode: VisualMode;
  attempts: number;
  hintsUsed: number;
}): GradingResult {
  const { actual, expected, config, visualMode, attempts, hintsUsed } = params;

  if (actual.rows.length === 0 && expected.rows.length > 0) {
    return {
      isCorrect: false,
      feedbackType: 'empty_result',
      starsEarned: 0,
      summary: 'Hasil query kosong (0 baris).',
      details: `Diharapkan ${expected.rows.length} baris, namun query mengembalikan 0 baris.`,
      expectedRowCount: expected.rows.length,
      actualRowCount: 0,
    };
  }

  if (actual.columns.length !== expected.columns.length) {
    return {
      isCorrect: false,
      feedbackType: 'wrong_value',
      starsEarned: 0,
      summary: `Jumlah kolom belum cocok (didapat ${actual.columns.length}, diharapkan ${expected.columns.length}).`,
      details: `Kolom diharapkan sekitar: ${expected.columns.join(', ')}`,
      expectedRowCount: expected.rows.length,
      actualRowCount: actual.rows.length,
    };
  }

  if (config.strictColumnNames) {
    const actualCols = actual.columns.map((c) => c.toLowerCase());
    const expectedCols = expected.columns.map((c) => c.toLowerCase());
    const colNamesMatch = actualCols.every((c, idx) => c === expectedCols[idx]);
    if (!colNamesMatch) {
      return {
        isCorrect: false,
        feedbackType: 'wrong_value',
        starsEarned: 0,
        summary: 'Nama alias kolom belum sesuai permintaan misi.',
        details: `Diharapkan: ${expected.columns.join(', ')} | Didapat: ${actual.columns.join(', ')}`,
        expectedRowCount: expected.rows.length,
        actualRowCount: actual.rows.length,
      };
    }
  }

  if (actual.rows.length !== expected.rows.length) {
    const feedbackType: FeedbackType =
      actual.rows.length > expected.rows.length ? 'too_many_rows' : 'wrong_entity';
    return {
      isCorrect: false,
      feedbackType,
      starsEarned: 0,
      summary: `Jumlah baris berbeda: didapat ${actual.rows.length}, diharapkan ${expected.rows.length}.`,
      details:
        actual.rows.length > expected.rows.length
          ? 'Terlalu banyak baris yang ikut terpilih. Perketat kondisi WHERE, HAVING, atau tambahkan LIMIT.'
          : 'Beberapa baris yang seharusnya masuk belum terpilih. Cek lagi operator perbandinganmu.',
      expectedRowCount: expected.rows.length,
      actualRowCount: actual.rows.length,
    };
  }

  const actualTuples = actual.rows.map((r) => rowToTuple(r, actual.columns));
  const expectedTuples = expected.rows.map((r) => rowToTuple(r, expected.columns));

  if (!config.orderSensitive) {
    actualTuples.sort((a, b) => tupleSortKey(a).localeCompare(tupleSortKey(b)));
    expectedTuples.sort((a, b) => tupleSortKey(a).localeCompare(tupleSortKey(b)));
  }

  for (let i = 0; i < expectedTuples.length; i++) {
    const rowA = actualTuples[i];
    const rowB = expectedTuples[i];
    for (let j = 0; j < rowB.length; j++) {
      if (!cellsEqual(rowA[j], rowB[j], config.floatTolerance)) {
        const feedbackType: FeedbackType =
          visualMode === 'scoreboard_metric' ? 'wrong_value' : 'wrong_entity';
        return {
          isCorrect: false,
          feedbackType,
          starsEarned: 0,
          summary: config.orderSensitive
            ? `Urutan atau nilai pada baris ke-${i + 1} belum cocok.`
            : 'Isi data belum sepenuhnya cocok dengan target misi.',
          details: `Baris ke-${i + 1}: didapat "${String(rowA[j])}", bukan hasil yang diharapkan.`,
          expectedRowCount: expected.rows.length,
          actualRowCount: actual.rows.length,
        };
      }
    }
  }

  const starsEarned = calculateStars(attempts, hintsUsed);
  return {
    isCorrect: true,
    feedbackType: 'correct',
    starsEarned,
    summary: 'Misi berhasil diselesaikan!',
    expectedRowCount: expected.rows.length,
    actualRowCount: actual.rows.length,
  };
}
