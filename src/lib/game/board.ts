import { BOARD_WIDTH, BOARD_HEIGHT } from '@/lib/constants';
import type { Board, PuyoColor } from '@/types/game';

export function emptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
}

export function cloneBoard(board: Board): Board {
  return board.map(row => [...row]);
}

export function isInBounds(x: number, y: number): boolean {
  return x >= 0 && x < BOARD_WIDTH && y >= 0 && y < BOARD_HEIGHT;
}

export function isEmpty(board: Board, x: number, y: number): boolean {
  if (!isInBounds(x, y)) return false;
  return board[y][x] === null;
}

export function setCell(board: Board, x: number, y: number, color: PuyoColor): void {
  if (isInBounds(x, y)) board[y][x] = color;
}

export function getCell(board: Board, x: number, y: number): PuyoColor {
  if (!isInBounds(x, y)) return null;
  return board[y][x];
}
