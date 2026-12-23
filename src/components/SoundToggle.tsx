import { Volume2, VolumeX } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';

interface SoundToggleProps {
  variant?: 'compact' | 'pill';
}

export function SoundToggle({ variant = 'compact' }: SoundToggleProps) {
  const { enabled, toggle } = useSoundEffects();

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={enabled}
        aria-label={
          enabled
            ? 'المؤثرات الصوتية مفعّلة — اضغط لكتمها'
            : 'المؤثرات الصوتية متوقفة — اضغط لتفعيلها'
        }
        className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          enabled
            ? 'border-[#047857]/45 bg-[#EBF9F3] text-[#047857] dark:border-[#10E5A0]/50 dark:bg-[#052018] dark:text-[#10E5A0]'
            : 'border-slate-900/12 bg-white/75 text-slate-600 hover:border-[#8A680E]/50 hover:text-[#0F172A] dark:border-white/12 dark:bg-[#04070F]/80 dark:text-slate-300 dark:hover:border-[#F5D061]/50 dark:hover:text-white'
        }`}
      >
        {enabled ? (
          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{enabled ? 'الصوت: مفعّل' : 'الصوت: متوقف'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={
        enabled
          ? 'المؤثرات الصوتية مفعّلة — اضغط لكتمها'
          : 'المؤثرات الصوتية متوقفة — اضغط لتفعيلها'
      }
      title={enabled ? 'المؤثرات الصوتية: مفعّلة (اضغط للكتم)' : 'المؤثرات الصوتية: متوقفة (اضغط للتفعيل)'}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border backdrop-blur-md transition-colors shrink-0 cursor-pointer ${
        enabled
          ? 'border-[#047857]/45 bg-[#EBF9F3]/90 text-[#047857] dark:border-[#10E5A0]/55 dark:bg-[#052018]/90 dark:text-[#10E5A0] dark:shadow-[0_0_12px_-3px_rgba(16,229,160,0.45)]'
          : 'border-slate-900/12 bg-white/75 text-slate-600 hover:border-[#8A680E]/50 hover:text-[#8A680E] dark:border-[#F5D061]/22 dark:bg-[#080E1C]/85 dark:text-slate-300 dark:hover:border-[#F5D061]/60 dark:hover:text-[#F5D061]'
      }`}
    >
      {enabled ? (
        <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}
