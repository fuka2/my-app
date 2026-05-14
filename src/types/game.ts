export type PuyoColor = 'red' | 'blue' | 'green' | 'yellow' | null;

export type Board = PuyoColor[][];

export type Rotation = 0 | 1 | 2 | 3; // 0=up 1=right 2=down 3=left

export interface PuyoPair {
  axisColor: PuyoColor;
  childColor: PuyoColor;
  axisX: number;
  axisY: number;
  rotation: Rotation;
}

export type GamePhase =
  | 'idle'
  | 'falling'
  | 'locking'
  | 'clearing'
  | 'dropping'
  | 'gameover';

export interface GameState {
  board: Board;
  current: PuyoPair | null;
  next: [PuyoPair, PuyoPair];
  score: number;
  highScore: number;
  level: number;
  chain: number;
  phase: GamePhase;
  clearingCells: [number, number][];
  started: boolean;
  paused: boolean;
}

export type GameAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'ROTATE_CW' }
  | { type: 'ROTATE_CCW' }
  | { type: 'SOFT_DROP' }
  | { type: 'HARD_DROP' }
  | { type: 'TICK' };
