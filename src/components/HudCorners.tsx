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
  const primaryColor =
    tone === 'emerald' ? 'var(--holo-secondary)' : 'var(--holo-primary)';
  const secondaryColor =
    tone === 'mixed' ? 'var(--holo-secondary)' : primaryColor;

  return (
    <span
      aria-hidden="true"
      className={`no-print pointer-events-none absolute ${offset} ${className}`}
    >
      <span
        style={{ borderColor: primaryColor }}
        className={`absolute top-0 right-0 border-t-[1.5px] border-r-[1.5px] opacity-85 ${dim}`}
      />
      <span
        style={{ borderColor: secondaryColor }}
        className={`absolute top-0 left-0 border-t-[1.5px] border-l-[1.5px] opacity-85 ${dim}`}
      />
      <span
        style={{ borderColor: secondaryColor }}
        className={`absolute bottom-0 right-0 border-b-[1.5px] border-r-[1.5px] opacity-85 ${dim}`}
      />
      <span
        style={{ borderColor: primaryColor }}
        className={`absolute bottom-0 left-0 border-b-[1.5px] border-l-[1.5px] opacity-85 ${dim}`}
      />
    </span>
  );
}
