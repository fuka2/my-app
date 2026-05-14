'use client';
import { useReducer, useCallback, useState, useEffect } from 'react';
import { gameReducer, initialState } from '@/lib/game/reducer';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useInput, useTouchInput } from '@/hooks/useInput';
import GameBoard from '@/components/game/GameBoard';
import NextPuyo from '@/components/game/NextPuyo';
import ScorePanel from '@/components/game/ScorePanel';
import GameOverlay from '@/components/game/GameOverlay';

export default function Home() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initialState);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const saved = localStorage.getItem('puyo-theme') as 'dark' | 'light' | null;
    if (saved) setTheme(saved);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light');
    localStorage.setItem('puyo-theme', theme);
  }, [theme]);

  const isActive = state.started && !state.paused && state.phase !== 'gameover' && state.phase !== 'idle';

  const tick = useCallback(() => dispatch({ type: 'TICK' }), []);

  useGameLoop(isActive, state.level, tick, state.phase);
  useInput(dispatch, isActive);
  useTouchInput(dispatch, isActive);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 transition-colors duration-300" style={{ background: 'var(--color-background)' }}>
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-700/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-700/20 rounded-full blur-3xl" />
      </div>

      <div className="relative flex items-start gap-4 sm:gap-6">
        {/* Left panel: Score */}
        <div className="flex flex-col gap-6 pt-2 w-20 sm:w-28">
          <ScorePanel
            score={state.score}
            highScore={state.highScore}
            level={state.level}
            chain={state.chain}
          />
        </div>

        {/* Board */}
        <div className="relative" style={{ width: 'min(60vw, 240px)' }}>
          <GameBoard
            board={state.board}
            current={state.current}
            clearingCells={state.clearingCells}
            chain={state.chain}
          />
          <GameOverlay
            phase={state.phase}
            paused={state.paused}
            score={state.score}
            highScore={state.highScore}
            onStart={() => dispatch({ type: 'START' })}
            onResume={() => dispatch({ type: 'RESUME' })}
            onReset={() => dispatch({ type: 'RESET' })}
          />
        </div>

        {/* Right panel: Next */}
        <div className="flex flex-col gap-6 pt-2 w-14 sm:w-20">
          <NextPuyo pairs={state.next} />
          {state.started && state.phase !== 'gameover' && (
            <button
              onClick={() => dispatch({ type: 'PAUSE' })}
              className="mt-4 text-white/30 hover:text-white/60 text-xs transition-colors"
            >
              {state.paused ? '▶' : '⏸'}
            </button>
          )}
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="text-white/30 hover:text-white/60 text-base transition-colors"
            title="ライト/ダーク切替"
          >
            {theme === 'dark' ? '☀' : '🌙'}
          </button>
        </div>
      </div>
    </main>
  );
}
