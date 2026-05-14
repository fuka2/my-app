import { COLORS, SPAWN_X, SPAWN_Y, BOARD_WIDTH, BOARD_HEIGHT } from '@/lib/constants';
import { isInBounds } from '@/lib/game/board';
import type { Board, PuyoPair, Rotation } from '@/types/game';

// Child offset relative to axis for each rotation
const CHILD_OFFSETS: Record<Rotation, [number, number]> = {
  0: [0, -1], // up
  1: [1,  0], // right
  2: [0,  1], // down
  3: [-1, 0], // left
};

export function childPosition(pair: PuyoPair): [number, number] {
  const [dx, dy] = CHILD_OFFSETS[pair.rotation];
  return [pair.axisX + dx, pair.axisY + dy];
}

export function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export function spawnPair(): PuyoPair {
  return {
    axisColor: randomColor(),
    childColor: randomColor(),
    axisX: SPAWN_X,
    axisY: SPAWN_Y,
    rotation: 0,
  };
}

function canOccupy(board: Board, x: number, y: number): boolean {
  if (!isInBounds(x, y)) return false;
  return board[y][x] === null;
}

export function canPlace(board: Board, pair: PuyoPair): boolean {
  const [cx, cy] = childPosition(pair);
  return canOccupy(board, pair.axisX, pair.axisY) && canOccupy(board, cx, cy);
}

export function tryMove(board: Board, pair: PuyoPair, dx: number, dy: number): PuyoPair | null {
  const moved = { ...pair, axisX: pair.axisX + dx, axisY: pair.axisY + dy };
  return canPlace(board, moved) ? moved : null;
}

export function tryRotateCW(board: Board, pair: PuyoPair): PuyoPair {
  const newRot = ((pair.rotation + 1) % 4) as Rotation;
  let rotated = { ...pair, rotation: newRot };
  if (canPlace(board, rotated)) return rotated;
  // wall kick: try shifting left then right
  for (const kick of [-1, 1, -2, 2]) {
    const kicked = { ...rotated, axisX: rotated.axisX + kick };
    if (canPlace(board, kicked)) return kicked;
  }
  return pair;
}

export function tryRotateCCW(board: Board, pair: PuyoPair): PuyoPair {
  const newRot = ((pair.rotation + 3) % 4) as Rotation;
  let rotated = { ...pair, rotation: newRot };
  if (canPlace(board, rotated)) return rotated;
  for (const kick of [-1, 1, -2, 2]) {
    const kicked = { ...rotated, axisX: rotated.axisX + kick };
    if (canPlace(board, kicked)) return kicked;
  }
  return pair;
}

export function hardDropY(board: Board, pair: PuyoPair): number {
  let y = pair.axisY;
  while (true) {
    const next = { ...pair, axisY: y + 1 };
    if (!canPlace(board, next)) break;
    y++;
  }
  return y;
}

export function lockPair(board: Board, pair: PuyoPair): Board {
  const next = board.map(r => [...r]);
  const [cx, cy] = childPosition(pair);
  if (isInBounds(pair.axisX, pair.axisY)) next[pair.axisY][pair.axisX] = pair.axisColor;
  if (isInBounds(cx, cy)) next[cy][cx] = pair.childColor;
  return next;
}

export function isSpawnBlocked(board: Board): boolean {
  const pair = spawnPair();
  return !canPlace(board, { ...pair, axisX: SPAWN_X, axisY: SPAWN_Y });
}

export function getGhostY(board: Board, pair: PuyoPair): number {
  return hardDropY(board, pair);
}
