import { useState, type ReactNode } from 'react';
import { Check, ChevronDown, Link2, Printer, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { HudCorners } from './HudCorners';

export interface TocItem {
  id: string;
  title: string;
  matchCount?: number;
}

interface LegalDocumentLayoutProps {
  kicker: string;
  title: string;
  summary: string;
  toc: TocItem[];
  searchSlot?: ReactNode;
  articleId?: string;
  children: ReactNode;
}

export function LegalDocumentLayout({
  kicker,
  title,
  summary,
  toc,
  searchSlot,
  articleId = 'legal-document-content',
  children,
}: LegalDocumentLayoutProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleJump = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState({}, '', `${window.location.pathname}#${id}`);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Digital Transparency Vault Header */}
      <div className="saba-hud-panel relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10">
        <HudCorners tone="mixed" />
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#047857]/30 bg-white/80 px-3 py-1 text-[#047857] dark:border-[#10E5A0]/35 dark:bg-[#04070F]/80 dark:text-[#10E5A0]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>خزنة الشفافية الرقمية</span>
          </span>
          <span className="text-slate-600 dark:text-slate-400">{kicker}</span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            آخر تحديث: {SITE_CONFIG.policiesUpdatedAt}
          </span>
        </div>

        <h1 className="saba-metallic-heading mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 dark:text-slate-300">
          {summary}
        </p>

        <div className="no-print mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-900/15 bg-white/85 px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-[#F5D061]/25 dark:bg-[#04070F]/80 dark:text-[#F8FAFC] dark:hover:border-[#F5D061] dark:hover:text-[#F5D061] whitespace-nowrap cursor-pointer"
          >
            {linkCopied ? (
              <>
                <Check className="h-4 w-4 text-[#047857] dark:text-[#10E5A0]" aria-hidden="true" />
                <span>تم نسخ رابط الصفحة</span>
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4" aria-hidden="true" />
                <span>نسخ رابط الصفحة</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-900/15 bg-white/85 px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#047857] hover:text-[#047857] dark:border-[#10E5A0]/25 dark:bg-[#04070F]/80 dark:text-[#F8FAFC] dark:hover:border-[#10E5A0] dark:hover:text-[#10E5A0] whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>طباعة الوثيقة</span>
          </button>
        </div>

        {searchSlot && <div className="mt-6 max-w-3xl">{searchSlot}</div>}
      </div>

      {/* Mobile quick TOC */}
      <div className="saba-hud-panel no-print mt-6 rounded-xl lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex min-h-12 w-full items-center justify-between px-4 py-3 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] cursor-pointer"
        >
          <span>فهرس الخزنة ({toc.length} بنود)</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {mobileTocOpen && (
          <nav
            aria-label="جدول المحتويات"
            className="border-t border-slate-900/10 px-4 py-3 dark:border-white/10"
          >
            <ol className="space-y-2 text-sm">
              {toc.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleJump(e, item.id)}
                    className="flex items-baseline justify-between gap-2 py-1 text-slate-700 hover:text-[#8A680E] dark:text-slate-300 dark:hover:text-[#F5D061]"
                  >
                    <span className="flex items-baseline gap-2">
                      <span className="saba-tabular text-xs font-bold text-[#8A680E] dark:text-[#F5D061]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{item.title}</span>
                    </span>
                    {typeof item.matchCount === 'number' && item.matchCount > 0 && (
                      <span className="saba-tabular text-xs font-bold text-[#047857] dark:text-[#10E5A0]">
                        {item.matchCount}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>

      {/* Desktop 2-column layout: Vault TOC + High-contrast calm document body */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <aside className="no-print hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <nav
            aria-label="جدول المحتويات"
            className="saba-hud-panel relative overflow-hidden rounded-xl p-6"
          >
            <HudCorners tone="emerald" size="sm" />
            <div className="flex items-center justify-between gap-2 border-b border-slate-900/10 pb-3 dark:border-white/10">
              <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                فهرس الوثيقة
              </h2>
              <span
                dir="ltr"
                className="saba-tabular text-[10px] font-bold tracking-[0.14em] text-[#047857] dark:text-[#10E5A0]"
              >
                {toc.length} ITEMS
              </span>
            </div>
            <ol className="mt-4 space-y-2.5 text-sm">
              {toc.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleJump(e, item.id)}
                    className="flex items-baseline justify-between gap-2.5 leading-6 text-slate-600 transition-colors hover:text-[#8A680E] dark:text-slate-300 dark:hover:text-[#F5D061]"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="saba-tabular text-xs font-bold text-[#8A680E] dark:text-[#F5D061]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{item.title}</span>
                    </span>
                    {typeof item.matchCount === 'number' && item.matchCount > 0 && (
                      <span className="saba-tabular text-xs font-bold text-[#047857] dark:text-[#10E5A0]">
                        {item.matchCount}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        {/* High-contrast, calm, print-ready document prose */}
        <article id={articleId} className="space-y-6 lg:col-span-8">
          {children}
        </article>
      </div>
    </div>
  );
}
