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
      style={{
        boxShadow: '0 8px 24px -6px var(--holo-shadow)',
      }}
      className="no-print fixed bottom-5 left-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--holo-border)] bg-[#0F172A] text-[#F8FAFC] transition-transform hover:-translate-y-0.5 dark:border-[color:var(--holo-primary)] dark:bg-[color:var(--holo-primary)] dark:text-[#04070F] cursor-pointer"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
