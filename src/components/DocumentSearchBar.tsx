import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';

interface DocumentSearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  totalSections: number;
  matchedSections: number;
  totalMatches: number;
  placeholder?: string;
  itemLabel?: string;
  containerId?: string;
}

export function DocumentSearchBar({
  query,
  onQueryChange,
  totalSections,
  matchedSections,
  totalMatches,
  placeholder = 'ابحث داخل الصفحة (مثال: الميكروفون، الحذف، Firebase)...',
  itemLabel = 'بند',
  containerId,
}: DocumentSearchBarProps) {
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    setActiveMatchIndex(0);
  }, [query]);

  useEffect(() => {
    const scope = containerId
      ? document.getElementById(containerId)
      : document;
    if (!scope) return;

    const allMarks = Array.from(
      scope.querySelectorAll<HTMLElement>('mark[data-search-match="true"]'),
    );

    allMarks.forEach((mark, idx) => {
      if (hasQuery && idx === activeMatchIndex) {
        mark.setAttribute('data-active-match', 'true');
        mark.style.outline = '2px solid #D4AF37';
        mark.style.outlineOffset = '1px';
      } else {
        mark.removeAttribute('data-active-match');
        mark.style.outline = '';
        mark.style.outlineOffset = '';
      }
    });
  }, [query, activeMatchIndex, totalMatches, hasQuery, containerId]);

  const jumpToMatch = (nextIndex: number) => {
    const scope = containerId
      ? document.getElementById(containerId)
      : document;
    if (!scope) return;

    const allMarks = Array.from(
      scope.querySelectorAll<HTMLElement>('mark[data-search-match="true"]'),
    );
    if (allMarks.length === 0) return;

    const wrapped = (nextIndex + allMarks.length) % allMarks.length;
    setActiveMatchIndex(wrapped);
    allMarks[wrapped].scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && hasQuery) {
      event.preventDefault();
      onQueryChange('');
    } else if (event.key === 'Enter' && totalMatches > 0) {
      event.preventDefault();
      jumpToMatch(event.shiftKey ? activeMatchIndex - 1 : activeMatchIndex + 1);
    }
  };

  return (
    <div className="no-print rounded-xl border border-slate-900/12 bg-white/85 p-3.5 shadow-xs backdrop-blur-md sm:p-4 dark:border-[#F5D061]/22 dark:bg-[#04070F]/80">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            inputMode="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="البحث الفوري داخل النصوص"
            className="min-h-11 w-full rounded-lg border border-slate-900/15 bg-[#EEF2F7] pr-10 pl-10 text-sm text-[#0F172A] placeholder:text-slate-500 focus:border-[#8A680E] focus:outline-none dark:border-white/15 dark:bg-[#080E1C] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:border-[#F5D061]"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                onQueryChange('');
                inputRef.current?.focus();
              }}
              aria-label="مسح البحث"
              className="absolute left-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {hasQuery && totalMatches > 0 && (
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <span className="saba-tabular text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
              {activeMatchIndex + 1} / {totalMatches}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => jumpToMatch(activeMatchIndex - 1)}
                aria-label="المطابقة السابقة"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/12 bg-[#F8F6F1] text-slate-700 transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-slate-200 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] cursor-pointer"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => jumpToMatch(activeMatchIndex + 1)}
                aria-label="المطابقة التالية"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/12 bg-[#F8F6F1] text-slate-700 transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-slate-200 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] cursor-pointer"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {hasQuery && (
        <div
          role="status"
          aria-live="polite"
          className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300"
        >
          {totalMatches > 0 ? (
            <>
              <span className="saba-tabular font-semibold text-[#047857] dark:text-[#34D399]">
                {totalMatches} تطابق
              </span>
              <span aria-hidden="true">·</span>
              <span className="saba-tabular">
                في {matchedSections} من أصل {totalSections} {itemLabel}
              </span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
                اضغط Enter للتنقل بين النتائج
              </span>
            </>
          ) : (
            <span className="text-slate-600 dark:text-slate-300">
              لا توجد نتائج مطابقة لعبارة «{query.trim()}». جرّب كلمة أقصر أو مختلفة.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
