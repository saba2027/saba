import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../utils/siteLogic';

interface ThemeToggleProps {
  preference: ThemePreference;
  onChange: (next: ThemePreference) => void;
  variant?: 'compact' | 'segmented';
}

const OPTIONS: { value: ThemePreference; label: string; shortLabel: string }[] = [
  { value: 'system', label: 'مظهر تلقائي حسب النظام', shortLabel: 'تلقائي' },
  { value: 'dark', label: 'المظهر الداكن', shortLabel: 'داكن' },
  { value: 'light', label: 'المظهر الفاتح', shortLabel: 'فاتح' },
];

const NEXT_ORDER: Record<ThemePreference, ThemePreference> = {
  system: 'dark',
  dark: 'light',
  light: 'system',
};

function ThemeIcon({ value, className }: { value: ThemePreference; className?: string }) {
  if (value === 'dark') return <Moon className={className} aria-hidden="true" />;
  if (value === 'light') return <Sun className={className} aria-hidden="true" />;
  return <Monitor className={className} aria-hidden="true" />;
}

export function ThemeToggle({ preference, onChange, variant = 'compact' }: ThemeToggleProps) {
  if (variant === 'segmented') {
    return (
      <div
        className="inline-flex items-center gap-1 rounded-lg border border-slate-900/12 bg-white/80 p-1 backdrop-blur-md dark:border-[color:var(--holo-border)] dark:bg-[#04070F]/85"
        role="group"
        aria-label="اختيار مظهر الموقع"
      >
        {OPTIONS.map((opt) => {
          const active = preference === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[color:var(--holo-primary)] dark:text-[#04070F]'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <ThemeIcon value={opt.value} className="h-3.5 w-3.5" />
              <span>{opt.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const current = OPTIONS.find((opt) => opt.value === preference) ?? OPTIONS[0];
  const next = NEXT_ORDER[preference];
  const nextOpt = OPTIONS.find((opt) => opt.value === next) ?? OPTIONS[0];

  return (
    <button
      type="button"
      onClick={() => onChange(next)}
      aria-label={`${current.label} — اضغط للتبديل إلى ${nextOpt.label}`}
      title={`المظهر الحالي: ${current.shortLabel} (اضغط للتبديل)`}
      className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border border-slate-900/12 bg-white/75 px-3 text-xs font-medium text-[#0F172A] backdrop-blur-md transition-colors hover:border-[color:var(--holo-primary)] hover:text-[color:var(--holo-primary)] dark:border-[color:var(--holo-border)] dark:bg-[#080E1C]/85 dark:text-[#F8FAFC] dark:hover:border-[color:var(--holo-primary)] dark:hover:text-[color:var(--holo-primary)] whitespace-nowrap shrink-0 cursor-pointer"
    >
      <ThemeIcon value={preference} className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">{current.shortLabel}</span>
    </button>
  );
}
