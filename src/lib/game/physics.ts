import { BOARD_WIDTH, BOARD_HEIGHT } from '@/lib/constants';
import { cloneBoard, getCell } from '@/lib/game/board';
import type { Board, PuyoColor } from '@/types/game';

const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]] as const;

function flood(board: Board, x: number, y: number, color: PuyoColor, visited: Set<string>): [number, number][] {
  const key = `${x},${y}`;
  if (visited.has(key)) return [];
  if (x < 0 || x >= BOARD_WIDTH || y < 0 || y >= BOARD_HEIGHT) return [];
  if (board[y][x] !== color) return [];
  visited.add(key);
  const cells: [number, number][] = [[x, y]];
  for (const [dx, dy] of DIRS) {
    cells.push(...flood(board, x + dx, y + dy, color, visited));
  }
  return cells;
}

export function findClearingGroups(board: Board): [number, number][] {
  const visited = new Set<string>();
  const result: [number, number][] = [];
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    for (let x = 0; x < BOARD_WIDTH; x++) {
      const color = board[y][x];
      if (!color || visited.has(`${x},${y}`)) continue;
      const group = flood(board, x, y, color, visited);
      if (group.length >= 4) result.push(...group);
    }
  }
  return result;
}

export function clearCells(board: Board, cells: [number, number][]): Board {
  const next = cloneBoard(board);
  for (const [x, y] of cells) next[y][x] = null;
  return next;
}

export function applyGravity(board: Board): Board {
  const next = cloneBoard(board);
  for (let x = 0; x < BOARD_WIDTH; x++) {
    const column: PuyoColor[] = [];
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      if (next[y][x] !== null) column.push(next[y][x]);
    }
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      next[y][x] = column[BOARD_HEIGHT - 1 - y] ?? null;
    }
  }
  return next;
}

export function hasFloating(board: Board): boolean {
  const after = applyGravity(board);
  for (let y = 0; y < BOARD_HEIGHT; y++)
    for (let x = 0; x < BOARD_WIDTH; x++)
      if (board[y][x] !== after[y][x]) return true;
  return false;
}
