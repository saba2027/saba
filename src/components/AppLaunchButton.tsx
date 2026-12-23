import { useState } from 'react';
import { ArrowUpLeft, Check, Copy, Mail, X } from 'lucide-react';
import { SITE_CONFIG, type RoutePath } from '../config/siteConfig';
import { isSafeExternalUrl } from '../utils/siteLogic';
import { SabaMark } from './SabaMark';
import { HudCorners } from './HudCorners';
import { useSoundEffects } from '../hooks/useSoundEffects';

interface AppLaunchButtonProps {
  label?: string;
  className?: string;
  onNavigate?: (path: RoutePath) => void;
}

const BUTTON_CLASSES =
  'saba-cta-scan inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#8A680E]/50 bg-gradient-to-l from-[#0F172A] via-[#131E33] to-[#0B2320] px-6 py-3 text-sm font-bold text-[#F8FAFC] shadow-[0_10px_28px_-12px_rgba(15,23,42,0.55)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-[0_12px_32px_-10px_rgba(212,175,55,0.42)] dark:border-[#F5D061]/65 dark:from-[#D4AF37] dark:via-[#F5D061] dark:to-[#D4AF37] dark:text-[#04070F] dark:shadow-[0_10px_30px_-10px_rgba(245,208,97,0.45)] dark:hover:border-[#10E5A0] dark:hover:shadow-[0_12px_36px_-8px_rgba(16,229,160,0.38)] whitespace-nowrap shrink-0';

export function AppLaunchButton({
  label = `إطلاق منصة ${SITE_CONFIG.appName}`,
  className = '',
  onNavigate,
}: AppLaunchButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { play } = useSoundEffects();

  const hasAppUrl = isSafeExternalUrl(SITE_CONFIG.appUrl);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.supportEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (hasAppUrl) {
    return (
      <a
        href={SITE_CONFIG.appUrl}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => play('hover')}
        onClick={() => play('launch')}
        className={`${BUTTON_CLASSES} ${className}`}
      >
        <span>{label}</span>
        <ArrowUpLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onMouseEnter={() => play('hover')}
        onClick={() => {
          play('launch');
          setOpen(true);
        }}
        className={`${BUTTON_CLASSES} cursor-pointer ${className}`}
      >
        <span>{label}</span>
        <ArrowUpLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070F]/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-launch-dialog-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="saba-hud-panel relative w-full max-w-md rounded-2xl p-6 text-[#0F172A] dark:text-[#F8FAFC]"
            onClick={(e) => e.stopPropagation()}
          >
            <HudCorners tone="mixed" inset="sm" />
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <SabaMark className="h-9 w-9 shrink-0" />
                <div>
                  <h2
                    id="app-launch-dialog-title"
                    className="font-display text-lg font-bold"
                  >
                    تطبيق {SITE_CONFIG.appName}
                  </h2>
                  <p className="text-xs font-medium text-[#047857] dark:text-[#10E5A0]">
                    بوابة الإطلاق الرسمية
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="إغلاق النافذة"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mb-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
              سيتم ربط هذا الزر بالرابط المباشر لتطبيق {SITE_CONFIG.appName} فور تفعيل النطاق الرسمي من ملف الإعدادات المركزي. لأي استفسار أو طلب وصول رسمي، يسعدنا تواصلك عبر البريد المعتمد.
            </p>

            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-slate-900/10 bg-[#EEF2F7]/80 px-4 py-3 dark:border-[#F5D061]/20 dark:bg-[#04070F]/80">
              <div className="flex min-w-0 items-center gap-2 text-sm font-medium">
                <Mail className="h-4 w-4 shrink-0 text-[#8A680E] dark:text-[#F5D061]" aria-hidden="true" />
                <span className="truncate saba-tabular" dir="ltr">
                  {SITE_CONFIG.supportEmail}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-slate-900/12 px-2.5 py-1 text-xs font-medium transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:hover:border-[#F5D061] dark:hover:text-[#F5D061] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#047857] dark:text-[#10E5A0]" aria-hidden="true" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate('/contact');
                  }}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#F5D061] dark:text-[#04070F] dark:hover:bg-[#D4AF37] cursor-pointer"
                >
                  الذهاب إلى صفحة التواصل
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-900/12 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/70 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
