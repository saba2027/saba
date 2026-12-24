import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#EEF2F7] p-6 text-[#0F172A] dark:bg-[#04070F] dark:text-[#F8FAFC]"
        >
          <div className="saba-hud-panel max-w-md rounded-2xl p-8 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
            <h1 className="mt-4 font-display text-xl font-bold">
              حدث خطأ غير متوقع في عرض الصفحة
            </h1>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
              يرجى إعادة تحميل الصفحة للمتابعة. نعتذر عن هذا الإزعاج المؤقت.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="saba-cta-holo mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>إعادة تحميل الصفحة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
