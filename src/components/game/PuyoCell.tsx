import { COLOR_CLASSES, GHOST_CLASSES } from '@/lib/constants';
import type { PuyoColor } from '@/types/game';

interface Props {
  color: PuyoColor;
  ghost?: boolean;
  clearing?: boolean;
}

export default function PuyoCell({ color, ghost = false, clearing = false }: Props) {
  if (!color) return <div className="w-full h-full" />;

  const base = ghost ? GHOST_CLASSES[color] : COLOR_CLASSES[color];

  return (
    <div
      className={[
        'w-full h-full rounded-full transition-all duration-100',
        base,
        clearing ? 'animate-pop scale-0' : 'scale-100',
      ].join(' ')}
    />
  );
}
