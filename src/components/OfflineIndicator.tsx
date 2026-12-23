import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-lg border border-amber-600/40 bg-[#0F172A] px-4 py-2.5 text-xs font-medium text-[#F8FAFC] shadow-lg dark:border-[#D4AF37]/40 dark:bg-[#131A26]"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
      <span>أنت تتصفح دون اتصال بالإنترنت · تُعرض النسخة المحفوظة مؤقتاً</span>
    </div>
  );
}
