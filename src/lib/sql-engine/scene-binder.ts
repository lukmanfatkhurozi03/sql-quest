import type {
  BoundSceneState,
  GradingResult,
  QueryResultData,
  SceneConfig,
} from '@/types/game';

function formatNumberId(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  const num = typeof val === 'number' ? val : Number(val);
  if (typeof val !== 'boolean' && String(val).trim() !== '' && !Number.isNaN(num)) {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(num);
  }
  return String(val);
}

function findMatchingEntityId(
  row: Record<string, unknown>,
  scene: SceneConfig,
): string | null {
  const preferredCol = scene.matchColumn;
  if (preferredCol && preferredCol in row) {
    const cell = String(row[preferredCol] ?? '').trim().toLowerCase();
    const match = scene.entities.find((e) => e.matchValue.toLowerCase() === cell);
    if (match) return match.id;
  }
  // Fallback: cek semua kolom string agar SELECT * tetap menggerakkan karakter!
  for (const val of Object.values(row)) {
    if (val === null || val === undefined) continue;
    const cell = String(val).trim().toLowerCase();
    const match = scene.entities.find((e) => e.matchValue.toLowerCase() === cell);
    if (match) return match.id;
  }
  return null;
}

export function createInitialSceneState(scene: SceneConfig): BoundSceneState {
  return {
    selectedEntityIds: [],
    podiumOrder: [],
    scoreboardEntries: [],
    expression: 'idle',
    npcDialog: scene.npc.introDialog,
    feedbackType: 'idle',
  };
}

export function bindQueryToScene(params: {
  scene: SceneConfig;
  result: QueryResultData | null;
  grading: GradingResult | null;
  syntaxError?: string;
}): BoundSceneState {
  const { scene, result, grading, syntaxError } = params;

  if (syntaxError) {
    return {
      selectedEntityIds: [],
      podiumOrder: [],
      scoreboardEntries: [],
      expression: 'confused',
      npcDialog: scene.npc.feedbackDialogs.syntax_error,
      feedbackType: 'syntax_error',
    };
  }

  if (!result || !grading) {
    return createInitialSceneState(scene);
  }

  const matchedOrderedIds: string[] = [];
  const podiumOrder: { entityId: string; rank: number; metricText?: string }[] = [];

  result.rows.forEach((row, idx) => {
    const entityId = findMatchingEntityId(row, scene);
    if (entityId) {
      if (!matchedOrderedIds.includes(entityId)) {
        matchedOrderedIds.push(entityId);
      }
      if (scene.visualMode === 'podium_rank' && podiumOrder.length < 3) {
        const numericCol = result.columns.find(
          (c) => c !== scene.matchColumn && !Number.isNaN(Number(row[c])),
        );
        podiumOrder.push({
          entityId,
          rank: idx + 1,
          metricText: numericCol ? formatNumberId(row[numericCol]) : undefined,
        });
      }
    }
  });

  const scoreboardEntries: { label: string; value: string }[] = [];
  if (scene.visualMode === 'scoreboard_metric') {
    if (result.rows.length === 1 && result.columns.length === 1) {
      const col = result.columns[0];
      scoreboardEntries.push({
        label: scene.metricLabel || col,
        value: formatNumberId(result.rows[0][col]),
      });
    } else if (
      result.rows.length === 1 &&
      result.columns.length > 1 &&
      result.columns.every((c) => !Number.isNaN(Number(result.rows[0][c])))
    ) {
      for (const col of result.columns) {
        scoreboardEntries.push({
          label: col,
          value: formatNumberId(result.rows[0][col]),
        });
      }
    } else {
      for (const row of result.rows.slice(0, 6)) {
        const [firstCol, secondCol] = result.columns;
        if (firstCol && secondCol) {
          scoreboardEntries.push({
            label: String(row[firstCol] ?? '-'),
            value: formatNumberId(row[secondCol]),
          });
        } else if (firstCol) {
          scoreboardEntries.push({
            label: firstCol,
            value: formatNumberId(row[firstCol]),
          });
        }
      }
    }
  }

  const expression: BoundSceneState['expression'] = grading.isCorrect
    ? 'happy'
    : matchedOrderedIds.length > 0 || scoreboardEntries.length > 0
      ? 'confused'
      : 'confused';

  const npcDialog = grading.isCorrect
    ? scene.npc.successDialog
    : scene.npc.feedbackDialogs[
        grading.feedbackType === 'idle' || grading.feedbackType === 'correct'
          ? 'wrong_value'
          : grading.feedbackType
      ];

  return {
    selectedEntityIds: matchedOrderedIds,
    podiumOrder,
    scoreboardEntries,
    expression,
    npcDialog,
    feedbackType: grading.feedbackType,
  };
}
