import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="العودة للأعلى"
      className="no-print fixed bottom-5 left-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#8A680E]/40 bg-[#0F172A] text-[#F8FAFC] shadow-lg transition-transform hover:-translate-y-0.5 dark:border-[#F5D061]/60 dark:bg-[#F5D061] dark:text-[#04070F] dark:shadow-[0_8px_24px_-6px_rgba(245,208,97,0.55)] cursor-pointer"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
