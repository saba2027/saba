import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>تثبيت الموقع كتطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>إضافة للشاشة الرئيسية</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/70 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-xl border border-slate-900/12 bg-white p-6 text-[#0F172A] shadow-2xl dark:border-white/12 dark:bg-[#131A26] dark:text-[#F8FAFC]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 id="ios-install-title" className="font-display text-lg font-bold">
                  تثبيت {SITE_CONFIG.companyName} على iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 list-inside list-decimal space-y-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                <li>اضغط على زر <strong>المشاركة</strong> في شريط سفاري.</li>
                <li>مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
                <li>اضغط <strong>إضافة</strong> للوصول السريع دون إنترنت.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-[#F8FAFC] dark:bg-[#D4AF37] dark:text-[#0B1120] cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
