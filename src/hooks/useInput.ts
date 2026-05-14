'use client';
import { useEffect, useRef } from 'react';
import type { GameAction } from '@/types/game';

type Dispatch = (a: GameAction) => void;

const KEY_MAP: Record<string, GameAction['type']> = {
  ArrowLeft:  'MOVE_LEFT',
  KeyA:       'MOVE_LEFT',
  ArrowRight: 'MOVE_RIGHT',
  KeyD:       'MOVE_RIGHT',
  ArrowUp:    'ROTATE_CW',
  KeyW:       'ROTATE_CW',
  KeyX:       'ROTATE_CW',
  KeyZ:       'ROTATE_CCW',
  ArrowDown:  'SOFT_DROP',
  KeyS:       'SOFT_DROP',
  Space:      'HARD_DROP',
  Escape:     'PAUSE',
  KeyP:       'PAUSE',
};

const DAS_DELAY = 160;
const DAS_REPEAT = 50;

export function useInput(dispatch: Dispatch, active: boolean) {
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    if (!active) return;

    const onDown = (e: KeyboardEvent) => {
      const type = KEY_MAP[e.code];
      if (!type) return;
      e.preventDefault();
      if (timers.current[e.code]) return; // already held

      dispatch({ type } as GameAction);

      // DAS for movement only
      if (type === 'MOVE_LEFT' || type === 'MOVE_RIGHT') {
        timers.current[e.code] = setTimeout(() => {
          timers.current[e.code] = setInterval(() => {
            dispatch({ type } as GameAction);
          }, DAS_REPEAT) as unknown as ReturnType<typeof setTimeout>;
        }, DAS_DELAY);
      }
    };

    const onUp = (e: KeyboardEvent) => {
      clearTimeout(timers.current[e.code]);
      clearInterval(timers.current[e.code]);
      delete timers.current[e.code];
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      Object.values(timers.current).forEach(t => { clearTimeout(t); clearInterval(t); });
    };
  }, [active, dispatch]);
}

export function useTouchInput(dispatch: Dispatch, active: boolean) {
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!active) return;

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    };

    const onEnd = (e: TouchEvent) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx < 10 && absDy < 10) {
        // Tap: right half = rotate CW, left half = rotate CCW
        const mid = window.innerWidth / 2;
        dispatch({ type: t.clientX > mid ? 'ROTATE_CW' : 'ROTATE_CCW' });
      } else if (absDx > absDy) {
        dispatch({ type: dx > 0 ? 'MOVE_RIGHT' : 'MOVE_LEFT' });
      } else {
        dispatch({ type: dy > 30 ? (absDy > 80 ? 'HARD_DROP' : 'SOFT_DROP') : 'ROTATE_CW' });
      }
      start.current = null;
    };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd);
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
    };
  }, [active, dispatch]);
}
