import type { PuyoColor } from '@/types/game';

export const BOARD_WIDTH = 6;
export const BOARD_HEIGHT = 12;
export const HIDDEN_ROWS = 2;
export const VISIBLE_HEIGHT = BOARD_HEIGHT - HIDDEN_ROWS;

export const COLORS: PuyoColor[] = ['red', 'blue', 'green', 'yellow'];

export const CHAIN_BONUS = [0, 0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 480, 512];

export const SCORE_PER_PUYO = 10;

export const LEVEL_UP_SCORE = 1000;

// ms per automatic drop at each level (index = level-1, capped at 20)
export const DROP_INTERVALS = [
  1000, 900, 800, 700, 600, 500, 450, 400, 350, 300,
  250, 220, 190, 170, 150, 130, 110, 90, 70, 50,
];

export const SPAWN_X = 2;
export const SPAWN_Y = 1;

export const COLOR_CLASSES: Record<NonNullable<PuyoColor>, string> = {
  red:    'bg-red-500 shadow-[0_0_12px_2px_rgba(239,68,68,0.7)]',
  blue:   'bg-blue-500 shadow-[0_0_12px_2px_rgba(59,130,246,0.7)]',
  green:  'bg-emerald-500 shadow-[0_0_12px_2px_rgba(16,185,129,0.7)]',
  yellow: 'bg-yellow-400 shadow-[0_0_12px_2px_rgba(250,204,21,0.7)]',
};

export const GHOST_CLASSES: Record<NonNullable<PuyoColor>, string> = {
  red:    'bg-red-500/30 border border-red-500/50',
  blue:   'bg-blue-500/30 border border-blue-500/50',
  green:  'bg-emerald-500/30 border border-emerald-500/50',
  yellow: 'bg-yellow-400/30 border border-yellow-400/50',
};
