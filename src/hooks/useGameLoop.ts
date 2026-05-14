'use client';
import { useEffect, useRef } from 'react';
import { dropInterval } from '@/lib/game/score';

export function useGameLoop(
  active: boolean,
  level: number,
  onTick: () => void,
  phase: string,
) {
  const lastRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  // Phases where we want clearing/dropping ticks faster
  const interval = (phase === 'clearing' || phase === 'dropping' || phase === 'locking')
    ? 200
    : dropInterval(level);

  useEffect(() => {
    if (!active) return;

    const loop = (ts: number) => {
      if (ts - lastRef.current >= interval) {
        lastRef.current = ts;
        onTickRef.current();
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, interval]);
}
