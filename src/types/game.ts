export type SceneTheme = 'classroom' | 'cafe_shop' | 'analyst_office';

export type VisualMode = 'highlight_entities' | 'scoreboard_metric' | 'podium_rank';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type FeedbackType =
  | 'idle'
  | 'correct'
  | 'empty_result'
  | 'too_many_rows'
  | 'wrong_entity'
  | 'wrong_value'
  | 'syntax_error';

export interface TableColumnSchema {
  name: string;
  type: string;
  key?: 'PK' | 'FK';
}

export interface TableSchemaPreview {
  tableName: string;
  description: string;
  columns: TableColumnSchema[];
}

export interface SceneEntity {
  id: string;
  matchValue: string;
  label: string;
  sublabel?: string;
  avatar: string;
  shirtColor: string;
  hairColor?: string;
  skinTone?: string;
  bubbleSelected: string;
  bubbleWrong?: string;
}

export interface NpcConfig {
  name: string;
  role: string;
  avatar: string;
  introDialog: string;
  successDialog: string;
  feedbackDialogs: {
    empty_result: string;
    too_many_rows: string;
    wrong_entity: string;
    wrong_value: string;
    syntax_error: string;
  };
}

export interface SceneConfig {
  theme: SceneTheme;
  visualMode: VisualMode;
  matchColumn?: string;
  metricLabel?: string;
  npc: NpcConfig;
  entities: SceneEntity[];
}

export interface GradingConfig {
  orderSensitive: boolean;
  strictColumnNames: boolean;
  floatTolerance: number;
}

export interface Chapter {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  theme: SceneTheme;
  orderIndex: number;
  requiredStars: number;
  topicsSummary: string[];
}

export interface GameLevel {
  id: string;
  chapterId: string;
  chapterSlug: string;
  slug: string;
  orderIndex: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  missionBrief: string;
  setupSql: string;
  schemaPreview: TableSchemaPreview[];
  sceneConfig: SceneConfig;
  starterSql: string;
  solutionSql: string;
  hints: string[];
  explanationMd: string;
  gradingConfig: GradingConfig;
  baseXp: number;
  helperChips: string[];
}

export interface QueryResultData {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  truncated: boolean;
  executionTimeMs: number;
}

export interface GradingResult {
  isCorrect: boolean;
  feedbackType: FeedbackType;
  starsEarned: number;
  summary: string;
  details?: string;
  expectedRowCount?: number;
  actualRowCount?: number;
}

export interface BoundSceneState {
  selectedEntityIds: string[];
  podiumOrder: { entityId: string; rank: number; metricText?: string }[];
  scoreboardEntries: { label: string; value: string }[];
  expression: 'idle' | 'selected' | 'happy' | 'confused';
  npcDialog: string;
  feedbackType: FeedbackType;
}

export interface LevelProgress {
  levelId: string;
  status: 'in_progress' | 'completed';
  stars: number;
  bestSql: string;
  attemptsCount: number;
  hintsUsed: number;
  xpEarned: number;
  completedAt?: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: 'sparkles' | 'graduation' | 'coffee' | 'briefcase' | 'star' | 'flame' | 'trophy';
  xpReward: number;
}

export interface PlayerProfile {
  id: string;
  username: string;
  avatarId: string;
  totalXp: number;
  totalStars: number;
  currentStreak: number;
  longestStreak: number;
  lastPlayedDate?: string | null;
  isGuest: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  avatarId: string;
  totalXp: number;
  totalStars: number;
  currentStreak: number;
  isCurrentUser?: boolean;
}

export interface TutorialExampleTable {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface LevelTutorial {
  levelId: string;
  conceptTag: string;
  title: string;
  intro: string;
  caseTitle: string;
  inputTable: TutorialExampleTable;
  exampleSql: string;
  outputTable: TutorialExampleTable;
  takeaways: string[];
}

export type JobSector =
  | 'pemerintahan'
  | 'kesehatan'
  | 'logistik'
  | 'lingkungan'
  | 'inventori'
  | 'pendidikan';

export interface JobTicket {
  id: string;
  orderIndex: number;
  title: string;
  difficulty: Difficulty;
  topics: string[];
  requesterName: string;
  requesterRole: string;
  ticketMessage: string;
  expectedColumnsNote: string;
  solutionSql: string;
  hints: string[];
  explanationMd: string;
  gradingConfig: GradingConfig;
  xpReward: number;
  helperChips: string[];
}

export interface JobContract {
  id: string;
  slug: string;
  organization: string;
  city: string;
  sector: JobSector;
  sectorLabel: string;
  accentColor: string;
  summary: string;
  datasetContext: string;
  setupSql: string;
  schemaPreview: TableSchemaPreview[];
  tickets: JobTicket[];
}
