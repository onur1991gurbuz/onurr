export type Direction = 'N' | 'E' | 'S' | 'W';

export type BasicCommand = 'MOVE' | 'TURN_RIGHT' | 'TURN_LEFT';

export interface ProgramBlock {
  id: string;
  type: BasicCommand | 'REPEAT';
  count?: number;
  children?: ProgramBlock[];
}

export interface GridCoord {
  r: number;
  c: number;
}

export interface MazeLevel {
  id: string;
  number: number;
  title: string;
  concept: string;
  objective: string;
  hint: string;
  rows: number;
  cols: number;
  start: GridCoord;
  startDir: Direction;
  goal: GridCoord;
  obstacles: GridCoord[];
  batteries: GridCoord[];
  optimalBlocks: number;
  starterBlocks?: ProgramBlock[];
}

export interface PixelPuzzle {
  id: string;
  title: string;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  size: number;
  targetGrid: number[][];
  hint: string;
}

export interface BinaryNumberChallenge {
  id: string;
  targetNumber: number;
  prompt: string;
  funFact: string;
}

export interface DebugStep {
  id: string;
  text: string;
}

export interface DebugPuzzle {
  id: string;
  number: number;
  title: string;
  scenario: string;
  concept: string;
  bugType: 'Sıralama Hatası' | 'Yanlış Komut' | 'Döngü Hatası' | 'Koşul Hatası';
  mode: 'reorder' | 'fix-choice';
  brokenSteps: DebugStep[];
  correctOrderIds?: string[];
  faultyStepId?: string;
  fixOptions?: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  successExplanation: string;
}

export interface LogicTestCase {
  id: string;
  itemName: string;
  attributes: {
    label: string;
    value: string;
  }[];
  expectedBranch: 'A' | 'B';
}

export interface LogicRuleOption {
  id: string;
  expression: string;
  evaluate: (attrs: Record<string, string>) => boolean;
}

export interface LogicPuzzle {
  id: string;
  number: number;
  title: string;
  scenario: string;
  concept: string;
  branchALabel: string;
  branchBLabel: string;
  rulePrompt: string;
  ruleOptions: {
    id: string;
    expression: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  testCases: {
    id: string;
    itemName: string;
    traits: Record<string, string>;
    expectedBranch: 'A' | 'B';
  }[];
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  requirementText: string;
  category: 'Algoritma' | 'İkili Sistem' | 'Hata Ayıklama' | 'Mantık' | 'Ustalık';
}

export interface StudentProgress {
  completedLessons: string[];
  mazeStars: Record<string, number>;
  solvedPixelPuzzles: string[];
  solvedBinaryNumbers: string[];
  solvedDebugPuzzles: string[];
  solvedLogicPuzzles: string[];
}
