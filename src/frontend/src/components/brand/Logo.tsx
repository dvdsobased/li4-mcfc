import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/** Proporção do escudo após trim (`emblema-mcfc-web-transparent.png`). */
const EMBLEM_ASPECT = 1089 / 1444;

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 64,
  xl: 96,
};

export function Logo({ size = 'md', className }: LogoProps) {
  const height = sizeMap[size];
  const width = Math.round(height * EMBLEM_ASPECT);
  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <img
        src="/emblema.png"
        alt="Monte Córdova FC"
        width={width}
        height={height}
        className="block shrink-0 object-contain"
        style={{ height, width: 'auto', maxHeight: height }}
      />
    </div>
  );
}
