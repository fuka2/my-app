import type { GamePhase } from '@/types/game';

interface Props {
  phase: GamePhase;
  paused: boolean;
  score: number;
  highScore: number;
  onStart: () => void;
  onResume: () => void;
  onReset: () => void;
}

export default function GameOverlay({ phase, paused, score, highScore, onStart, onResume, onReset }: Props) {
  const btn = 'px-6 py-2 rounded-full font-bold text-sm tracking-wide transition-all duration-150 active:scale-95';

  if (phase === 'idle') {
    return (
      <Overlay>
        <Title>PUYO PUYO</Title>
        <p className="text-white/50 text-sm mb-6">モダンぷよぷよ</p>
        <button onClick={onStart} className={`${btn} bg-white text-gray-900 hover:bg-white/90`}>
          START
        </button>
        <Controls />
      </Overlay>
    );
  }

  if (phase === 'gameover') {
    return (
      <Overlay>
        <Title>GAME OVER</Title>
        <div className="mb-6 text-center">
          <p className="text-white/50 text-xs tracking-widest uppercase mb-1">Score</p>
          <p className="text-3xl font-extrabold text-white tabular-nums">{score.toLocaleString()}</p>
          {score >= highScore && score > 0 && (
            <p className="text-yellow-400 text-xs font-bold mt-1 tracking-widest">NEW BEST!</p>
          )}
        </div>
        <div className="flex gap-3">
          <button onClick={onReset} className={`${btn} bg-white/10 text-white hover:bg-white/20`}>
            MENU
          </button>
          <button onClick={onStart} className={`${btn} bg-white text-gray-900 hover:bg-white/90`}>
            RETRY
          </button>
        </div>
      </Overlay>
    );
  }

  if (paused) {
    return (
      <Overlay>
        <Title>PAUSED</Title>
        <div className="flex gap-3">
          <button onClick={onReset} className={`${btn} bg-white/10 text-white hover:bg-white/20`}>
            QUIT
          </button>
          <button onClick={onResume} className={`${btn} bg-white text-gray-900 hover:bg-white/90`}>
            RESUME
          </button>
        </div>
      </Overlay>
    );
  }

  return null;
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70 backdrop-blur-sm rounded-lg z-10">
      {children}
    </div>
  );
}

function Title({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="text-3xl font-black tracking-widest text-white mb-2">{children}</h1>
  );
}

function Controls() {
  return (
    <div className="mt-6 text-white/30 text-xs text-center leading-6">
      <p>← → / A D &nbsp; 移動</p>
      <p>↑ / W / X &nbsp; 時計回り</p>
      <p>Z &nbsp; 反時計回り</p>
      <p>↓ / S &nbsp; ソフトドロップ</p>
      <p>Space &nbsp; ハードドロップ</p>
      <p>Esc / P &nbsp; ポーズ</p>
    </div>
  );
}
