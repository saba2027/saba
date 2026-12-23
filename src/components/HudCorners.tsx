interface HudCornersProps {
  tone?: 'gold' | 'emerald' | 'mixed';
  size?: 'sm' | 'md';
  inset?: 'none' | 'sm';
  className?: string;
}

export function HudCorners({
  tone = 'gold',
  size = 'md',
  inset = 'none',
  className = '',
}: HudCornersProps) {
  const dim = size === 'sm' ? 'h-2.5 w-2.5' : 'h-4 w-4';
  const offset = inset === 'sm' ? 'inset-2' : 'inset-0';
  const primaryBorder =
    tone === 'emerald'
      ? 'border-[#047857]/80 dark:border-[#10E5A0]/85'
      : 'border-[#8A680E]/80 dark:border-[#F5D061]/85';
  const secondaryBorder =
    tone === 'mixed'
      ? 'border-[#047857]/80 dark:border-[#10E5A0]/85'
      : primaryBorder;

  return (
    <span
      aria-hidden="true"
      className={`no-print pointer-events-none absolute ${offset} ${className}`}
    >
      <span className={`absolute top-0 right-0 border-t-[1.5px] border-r-[1.5px] ${dim} ${primaryBorder}`} />
      <span className={`absolute top-0 left-0 border-t-[1.5px] border-l-[1.5px] ${dim} ${secondaryBorder}`} />
      <span className={`absolute bottom-0 right-0 border-b-[1.5px] border-r-[1.5px] ${dim} ${secondaryBorder}`} />
      <span className={`absolute bottom-0 left-0 border-b-[1.5px] border-l-[1.5px] ${dim} ${primaryBorder}`} />
    </span>
  );
}
