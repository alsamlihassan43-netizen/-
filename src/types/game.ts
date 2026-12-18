export type DomainId =
  | 'place_value'
  | 'multiplication'
  | 'fractions'
  | 'geometry'
  | 'data_prob';

export type QuestionInteractionType =
  | 'multiple_choice'
  | 'abacus_build'
  | 'array_build'
  | 'fraction_shade'
  | 'geo_area_build'
  | 'clock_read'
  | 'numeric_input'
  | 'comparison_pick';

export type DifficultyTier = 'foundation' | 'practice' | 'mastery';

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

export interface MarbleDatum {
  label: string;
  count: number;
  color: string;
}

export interface PictographRow {
  label: string;
  iconsCount: number;
  symbolEmoji: string;
}

export interface QuestionVisualData {
  // For abacus_build
  targetNumber?: number;
  // For array_build
  targetRows?: number;
  targetCols?: number;
  // For fraction_shade
  totalParts?: number;
  targetNumerator?: number;
  // For geo_area_build
  gridSize?: number;
  targetArea?: number;
  shapeLabel?: string;
  // For clock_read
  clockHour?: number;
  clockMinute?: number;
  // For comparison_pick
  compareLeft?: string;
  compareRight?: string;
  // For numeric_input
  targetNumericAnswer?: number;
  numericUnit?: string;
  // For bar chart
  barChart?: {
    title: string;
    unit: string;
    items: BarDatum[];
  };
  // For pictograph
  pictograph?: {
    title: string;
    keyText: string;
    rows: PictographRow[];
  };
  // For probability marble bag
  marbleBag?: {
    title: string;
    marbles: MarbleDatum[];
  };
  // For visual number pattern or geometry figure
  patternSequence?: string[];
  geometryShape?: 'square' | 'rectangle' | 'triangle' | 'cube' | 'cylinder' | 'pentagon';
  dimensions?: { widthLabel?: string; heightLabel?: string; sideLabel?: string };
}

export interface MathQuestion {
  id: string;
  domainId: DomainId;
  tier: DifficultyTier;
  interactionType: QuestionInteractionType;
  lessonTitle: string;
  prompt: string;
  hint: string;
  explanation: string;
  points: number;
  options?: string[];
  correctOptionIndex?: number;
  visual?: QuestionVisualData;
}

export interface Classroom {
  id: DomainId;
  roomNumber: string;
  floor: 1 | 2 | 3;
  floorLabel: string;
  title: string;
  subtitle: string;
  curriculumTopics: string[];
  teacherName: string;
  teacherTitle: string;
  teacherImage: string;
  teacherGreeting: string;
  badgeTitle: string;
  badgeDescription: string;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  questions: MathQuestion[];
}

export type StudentAvatarId = 'faris' | 'reem' | 'nawaf' | 'sara';

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  requiredStars: number;
  requiredDomainBadge?: DomainId;
  iconKey: 'crown' | 'abacus' | 'glasses' | 'trophy' | 'medal' | 'compass' | 'book' | 'rocket';
  tierLabel: string;
}

export interface GameProgress {
  studentName: string;
  avatarId: StudentAvatarId;
  stars: number;
  bestStreak: number;
  currentStreak: number;
  solvedQuestionIds: string[];
  masteredDomainIds: DomainId[];
  championWins: number;
  intensiveDrillsCompleted: number;
  soundEnabled: boolean;
}
