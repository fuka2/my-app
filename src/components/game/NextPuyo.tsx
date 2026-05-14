import PuyoCell from './PuyoCell';
import type { PuyoPair } from '@/types/game';

interface Props {
  pairs: [PuyoPair, PuyoPair];
}

function MiniPair({ pair, size }: { pair: PuyoPair; size: string }) {
  return (
    <div className={`flex flex-col gap-1 items-center`} style={{ width: size }}>
      <div style={{ width: size, height: size }}>
        <PuyoCell color={pair.childColor} />
      </div>
      <div style={{ width: size, height: size }}>
        <PuyoCell color={pair.axisColor} />
      </div>
    </div>
  );
}

export default function NextPuyo({ pairs }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-bold tracking-widest text-white/50 uppercase">Next</p>
      <div className="flex flex-col gap-4">
        <MiniPair pair={pairs[0]} size="2rem" />
        <MiniPair pair={pairs[1]} size="1.5rem" />
      </div>
    </div>
  );
}
