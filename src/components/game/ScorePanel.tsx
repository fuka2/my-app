interface Props {
  score: number;
  highScore: number;
  level: number;
  chain: number;
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold tracking-widest text-white/40 uppercase">{label}</span>
      <span className="text-xl font-extrabold tabular-nums text-white leading-none">{value}</span>
    </div>
  );
}

export default function ScorePanel({ score, highScore, level, chain }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <Stat label="Score" value={score.toLocaleString()} />
      <Stat label="Best" value={highScore.toLocaleString()} />
      <Stat label="Level" value={level} />
      {chain > 0 && (
        <div className="animate-bounce">
          <Stat label="Chain" value={`${chain}×`} />
        </div>
      )}
    </div>
  );
}
