import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { SITE_CONFIG } from '../config/siteConfig';
import { SabaMark } from './SabaMark';
import { HudCorners } from './HudCorners';

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

export function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    signInWithGoogle,
    signInWithApple,
    busy,
    authError,
  } = useAuth();

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070F]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div
        className="saba-hud-panel relative w-full max-w-md rounded-2xl p-6 text-[#0F172A] dark:text-[#F8FAFC]"
        onClick={(e) => e.stopPropagation()}
      >
        <HudCorners tone="mixed" inset="sm" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <SabaMark className="h-9 w-9 shrink-0" />
            <div>
              <h2 id="auth-modal-title" className="font-display text-lg font-extrabold">
                الحساب والدخول السريع
              </h2>
              <p
                style={{ color: 'var(--holo-secondary)' }}
                className="text-xs font-semibold"
              >
                عبر Google أو Apple فقط
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="إغلاق نافذة تسجيل الدخول"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
          يمكنك تصفح جميع صفحات {SITE_CONFIG.companyName} واستخدام خدمة الترجمة بالذكاء الاصطناعي دون الحاجة إلى حساب. عند إنشاء حساب أو تسجيل الدخول عبر Google أو Apple، يمكنك حفظ سجل ترجماتك الخاص بأمان.
        </p>

        {authError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs leading-6 text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => void signInWithGoogle()}
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-900/15 bg-white px-4 py-3 text-sm font-bold text-[#0F172A] shadow-sm transition-all hover:border-[color:var(--holo-primary)] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#0B1324] dark:text-[#F8FAFC] cursor-pointer"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <GoogleIcon />}
            <span>المتابعة بحساب Google</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void signInWithApple()}
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-900/15 bg-[#0F172A] px-4 py-3 text-sm font-bold text-[#F8FAFC] shadow-sm transition-all hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/20 dark:bg-white dark:text-[#04070F] cursor-pointer"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <AppleIcon />}
            <span>المتابعة بحساب Apple</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/10 pt-4 text-[11px] text-slate-600 dark:border-white/10 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--holo-secondary)' }} aria-hidden="true" />
            <span>مصادقة مشفّرة بدون كلمات مرور محلية</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--holo-primary)' }} aria-hidden="true" />
            <span>التصفح متاح للزوار</span>
          </span>
        </div>
      </div>
    </div>
  );
}
