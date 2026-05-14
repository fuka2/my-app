'use client';
import PuyoCell from './PuyoCell';
import { BOARD_WIDTH, BOARD_HEIGHT, HIDDEN_ROWS } from '@/lib/constants';
import { childPosition, getGhostY } from '@/lib/game/puyo';
import type { Board, PuyoPair, PuyoColor } from '@/types/game';

interface Props {
  board: Board;
  current: PuyoPair | null;
  clearingCells: [number, number][];
  chain: number;
}

export default function GameBoard({ board, current, clearingCells, chain }: Props) {
  const clearSet = new Set(clearingCells.map(([x, y]) => `${x},${y}`));

  // Build overlay: ghost + current pair
  const overlay: Map<string, { color: PuyoColor; ghost: boolean }> = new Map();

  if (current) {
    const ghostY = getGhostY(board, current);
    const [cx, cy] = childPosition(current);
    const ghostChildY = ghostY + (cy - current.axisY);
    const ghostChildX = cx; // child X doesn't change with Y drop

    // Ghost
    overlay.set(`${current.axisX},${ghostY}`, { color: current.axisColor, ghost: true });
    overlay.set(`${ghostChildX},${ghostChildY}`, { color: current.childColor, ghost: true });

    // Active pair (overwrites ghost if same cell)
    overlay.set(`${current.axisX},${current.axisY}`, { color: current.axisColor, ghost: false });
    overlay.set(`${cx},${cy}`, { color: current.childColor, ghost: false });
  }

  const visibleRows = BOARD_HEIGHT - HIDDEN_ROWS;

  return (
    <div
      className="relative grid border-2 border-white/20 rounded-lg overflow-hidden bg-gray-950/80 backdrop-blur"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)`,
        gridTemplateRows: `repeat(${visibleRows}, 1fr)`,
        width: '100%',
        aspectRatio: `${BOARD_WIDTH} / ${visibleRows}`,
      }}
    >
      {Array.from({ length: visibleRows }, (_, rowIdx) => {
        const y = rowIdx + HIDDEN_ROWS;
        return Array.from({ length: BOARD_WIDTH }, (_, x) => {
          const key = `${x},${y}`;
          const over = overlay.get(key);
          const boardColor = board[y][x];
          const color = over?.color ?? boardColor;
          const ghost = over?.ghost ?? false;
          const clearing = clearSet.has(key);

          return (
            <div key={key} className="p-[2px]">
              <PuyoCell color={color} ghost={ghost} clearing={clearing} />
            </div>
          );
        });
      })}
      {chain >= 2 && clearingCells.length > 0 && (
        <div
          key={chain}
          className="absolute top-1/2 left-1/2 pointer-events-none z-20 text-white font-black text-3xl drop-shadow-lg whitespace-nowrap"
          style={{ animation: 'chain-pop 0.8s ease-out forwards' }}
        >
          {chain}連鎖!
        </div>
      )}
    </div>
  );
}
