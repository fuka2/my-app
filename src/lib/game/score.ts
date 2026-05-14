import { CHAIN_BONUS, SCORE_PER_PUYO, LEVEL_UP_SCORE, DROP_INTERVALS } from '@/lib/constants';

export function calcScore(clearedCount: number, chain: number): number {
  const bonus = CHAIN_BONUS[Math.min(chain, CHAIN_BONUS.length - 1)] || 0;
  return clearedCount * SCORE_PER_PUYO * (1 + bonus);
}

export function calcLevel(score: number): number {
  return Math.floor(score / LEVEL_UP_SCORE) + 1;
}

export function dropInterval(level: number): number {
  const idx = Math.min(level - 1, DROP_INTERVALS.length - 1);
  return DROP_INTERVALS[idx];
}
