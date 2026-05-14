import { emptyBoard } from '@/lib/game/board';
import { spawnPair, tryMove, tryRotateCW, tryRotateCCW, hardDropY, lockPair, canPlace, childPosition } from '@/lib/game/puyo';
import { findClearingGroups, clearCells, applyGravity } from '@/lib/game/physics';
import { calcScore, calcLevel } from '@/lib/game/score';
import { HIDDEN_ROWS } from '@/lib/constants';
import type { GameState, GameAction } from '@/types/game';

function loadHighScore(): number {
  if (typeof window === 'undefined') return 0;
  return parseInt(localStorage.getItem('puyo-highscore') ?? '0', 10);
}

function saveHighScore(score: number): void {
  if (typeof window !== 'undefined') localStorage.setItem('puyo-highscore', String(score));
}

export function initialState(): GameState {
  return {
    board: emptyBoard(),
    current: null,
    next: [spawnPair(), spawnPair()],
    score: 0,
    highScore: loadHighScore(),
    level: 1,
    chain: 0,
    phase: 'idle',
    clearingCells: [],
    started: false,
    paused: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (state.paused && action.type !== 'PAUSE' && action.type !== 'RESUME' && action.type !== 'RESET') {
    return state;
  }

  switch (action.type) {
    case 'START': {
      const current = state.next[0];
      return {
        ...state,
        board: emptyBoard(),
        current,
        next: [state.next[1], spawnPair()],
        score: 0,
        level: 1,
        chain: 0,
        phase: 'falling',
        clearingCells: [],
        started: true,
        paused: false,
      };
    }

    case 'RESET':
      return { ...initialState(), highScore: state.highScore };

    case 'PAUSE':
      return state.phase === 'gameover' ? state : { ...state, paused: !state.paused };

    case 'RESUME':
      return { ...state, paused: false };

    case 'MOVE_LEFT': {
      if (!state.current || state.phase !== 'falling') return state;
      const moved = tryMove(state.board, state.current, -1, 0);
      return moved ? { ...state, current: moved } : state;
    }

    case 'MOVE_RIGHT': {
      if (!state.current || state.phase !== 'falling') return state;
      const moved = tryMove(state.board, state.current, 1, 0);
      return moved ? { ...state, current: moved } : state;
    }

    case 'ROTATE_CW': {
      if (!state.current || state.phase !== 'falling') return state;
      return { ...state, current: tryRotateCW(state.board, state.current) };
    }

    case 'ROTATE_CCW': {
      if (!state.current || state.phase !== 'falling') return state;
      return { ...state, current: tryRotateCCW(state.board, state.current) };
    }

    case 'SOFT_DROP': {
      if (!state.current || state.phase !== 'falling') return state;
      const moved = tryMove(state.board, state.current, 0, 1);
      return moved ? { ...state, current: moved } : state;
    }

    case 'HARD_DROP': {
      if (!state.current || state.phase !== 'falling') return state;
      const ghostY = hardDropY(state.board, state.current);
      const dropped = { ...state.current, axisY: ghostY };
      const newBoard = lockPair(state.board, dropped);
      return { ...state, board: newBoard, current: null, phase: 'locking', chain: 0 };
    }

    case 'TICK': {
      if (state.phase === 'falling') {
        if (!state.current) return state;
        const moved = tryMove(state.board, state.current, 0, 1);
        if (moved) return { ...state, current: moved };
        // Lock
        const newBoard = lockPair(state.board, state.current);
        return { ...state, board: newBoard, current: null, phase: 'locking', chain: 0 };
      }

      if (state.phase === 'locking') {
        const gravityBoard = applyGravity(state.board);
        const clearing = findClearingGroups(gravityBoard);
        if (clearing.length === 0) {
          // Check game over: any puyo in hidden rows
          const isOver = gravityBoard.slice(0, HIDDEN_ROWS).some(row => row.some(c => c !== null));
          if (isOver) {
            const hs = Math.max(state.score, state.highScore);
            saveHighScore(hs);
            return { ...state, board: gravityBoard, phase: 'gameover', highScore: hs };
          }
          // Spawn next
          const next0 = state.next[0];
          if (!canPlace(gravityBoard, next0)) {
            const hs = Math.max(state.score, state.highScore);
            saveHighScore(hs);
            return { ...state, board: gravityBoard, phase: 'gameover', highScore: hs };
          }
          return {
            ...state,
            board: gravityBoard,
            current: next0,
            next: [state.next[1], spawnPair()],
            phase: 'falling',
            chain: 0,
          };
        }
        return { ...state, board: gravityBoard, clearingCells: clearing, phase: 'clearing' };
      }

      if (state.phase === 'clearing') {
        const clearedBoard = clearCells(state.board, state.clearingCells);
        const newChain = state.chain + 1;
        const added = calcScore(state.clearingCells.length, newChain);
        const newScore = state.score + added;
        const newLevel = calcLevel(newScore);
        const hs = Math.max(newScore, state.highScore);
        if (hs > state.highScore) saveHighScore(hs);
        return {
          ...state,
          board: clearedBoard,
          score: newScore,
          highScore: hs,
          level: newLevel,
          chain: newChain,
          clearingCells: [],
          phase: 'dropping',
        };
      }

      if (state.phase === 'dropping') {
        const gravityBoard = applyGravity(state.board);
        const clearing = findClearingGroups(gravityBoard);
        if (clearing.length > 0) {
          return { ...state, board: gravityBoard, clearingCells: clearing, phase: 'clearing' };
        }
        // Spawn next
        const next0 = state.next[0];
        if (!canPlace(gravityBoard, next0)) {
          const hs = Math.max(state.score, state.highScore);
          saveHighScore(hs);
          return { ...state, board: gravityBoard, phase: 'gameover', highScore: hs };
        }
        return {
          ...state,
          board: gravityBoard,
          current: next0,
          next: [state.next[1], spawnPair()],
          phase: 'falling',
          chain: 0,
          clearingCells: [],
        };
      }

      return state;
    }

    default:
      return state;
  }
}
