import {
  ACCENT_PALETTES,
  getNextAccentPalette,
  type AccentPaletteId,
} from '../utils/accentTheme';
import { useAccentPalette } from '../hooks/useAccentPalette';
import { useSoundEffects } from '../hooks/useSoundEffects';

interface AccentPaletteToggleProps {
  variant?: 'dots' | 'compact' | 'segmented';
}

export function AccentPaletteToggle({
  variant = 'dots',
}: AccentPaletteToggleProps) {
  const { palette, setPalette } = useAccentPalette();
  const { play } = useSoundEffects();

  const currentMeta =
    ACCENT_PALETTES.find((item) => item.id === palette) ?? ACCENT_PALETTES[0];

  const handleSelect = (next: AccentPaletteId) => {
    if (next === palette) return;
    play('tab');
    setPalette(next);
  };

  if (variant === 'segmented') {
    return (
      <div
        role="group"
        aria-label="لوحة ألوان الهولوغرام"
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-900/12 bg-white/80 p-1 backdrop-blur-md dark:border-[color:var(--holo-border)] dark:bg-[#04070F]/85"
      >
        {ACCENT_PALETTES.map((item) => {
          const active = item.id === palette;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-pressed={active}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[color:var(--holo-primary)] dark:text-[#04070F]'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: item.swatchColor }}
                className={`h-2.5 w-2.5 rounded-full ${
                  active ? 'ring-2 ring-white/40 dark:ring-[#04070F]/35' : ''
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'compact') {
    const nextId = getNextAccentPalette(palette);
    const nextMeta =
      ACCENT_PALETTES.find((item) => item.id === nextId) ?? ACCENT_PALETTES[0];

    return (
      <button
        type="button"
        onClick={() => handleSelect(nextId)}
        aria-label={`ألوان الهولوغرام: ${currentMeta.label} — اضغط للتبديل إلى ${nextMeta.label}`}
        title={`الإضاءة الحالية: ${currentMeta.label} (اضغط للتبديل إلى ${nextMeta.label})`}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-900/12 bg-white/75 backdrop-blur-md transition-colors hover:border-[color:var(--holo-primary)] dark:border-[color:var(--holo-border)] dark:bg-[#080E1C]/85 shrink-0 cursor-pointer"
      >
        <span
          aria-hidden="true"
          style={{
            background: `linear-gradient(135deg, ${currentMeta.swatchColor}, ${currentMeta.secondaryColor})`,
            boxShadow: `0 0 12px ${currentMeta.swatchColor}66`,
          }}
          className="h-4 w-4 rounded-full ring-2 ring-slate-900/10 dark:ring-white/20"
        />
      </button>
    );
  }

  // Desktop inline 3-orb holographic palette selector
  return (
    <div
      role="group"
      aria-label="تغيير لوحة ألوان الهولوغرام"
      className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-900/12 bg-white/75 px-1.5 backdrop-blur-md dark:border-[color:var(--holo-border)] dark:bg-[#080E1C]/85 shrink-0"
    >
      {ACCENT_PALETTES.map((item) => {
        const active = item.id === palette;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id)}
            aria-pressed={active}
            aria-label={item.label}
            title={item.label}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-transform cursor-pointer ${
              active
                ? 'scale-105 bg-slate-900/8 dark:bg-white/12'
                : 'opacity-70 hover:opacity-100 hover:bg-slate-900/5 dark:hover:bg-white/8'
            }`}
          >
            <span
              aria-hidden="true"
              style={{
                backgroundColor: item.swatchColor,
                boxShadow: active ? `0 0 10px ${item.swatchColor}` : 'none',
              }}
              className={`h-3.5 w-3.5 rounded-full transition-transform ${
                active ? 'ring-2 ring-slate-900/20 dark:ring-white/45' : ''
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
