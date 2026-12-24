import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HEADER_NAV_ITEMS, SITE_CONFIG, type RoutePath } from '../config/siteConfig';
import type { ThemePreference } from '../utils/siteLogic';
import { SabaMark } from './SabaMark';
import { ThemeToggle } from './ThemeToggle';
import { SoundToggle } from './SoundToggle';
import { AccentPaletteToggle } from './AccentPaletteToggle';
import { AppLaunchButton } from './AppLaunchButton';
import { useSoundEffects } from '../hooks/useSoundEffects';

interface HeaderProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  themePreference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

export function Header({
  currentPath,
  onNavigate,
  themePreference,
  onThemeChange,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { play } = useSoundEffects();
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updateIndicator = () => {
      const navEl = navRef.current;
      const activeEl = linkRefs.current[currentPath];
      if (!navEl || !activeEl) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      const navRect = navEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setIndicator({
        left: activeRect.left - navRect.left,
        width: activeRect.width,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [currentPath]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (path !== currentPath) {
      play('nav');
    }
    onNavigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 h-16 backdrop-blur-xl transition-[background-color,box-shadow] duration-200 ${
        scrolled
          ? 'bg-[#EEF2F7]/90 shadow-[0_8px_30px_-16px_rgba(15,23,42,0.22)] dark:bg-[#04070F]/88 dark:shadow-[0_10px_36px_-14px_rgba(0,0,0,0.85)]'
          : 'bg-[#EEF2F7]/72 dark:bg-[#04070F]/72'
      }`}
    >
      {/* Luminous bottom edge */}
      <div
        aria-hidden="true"
        style={{
          background: scrolled
            ? 'linear-gradient(to left, transparent, var(--holo-primary), transparent)'
            : 'linear-gradient(to left, transparent, var(--holo-secondary), transparent)',
        }}
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-px transition-opacity duration-300 ${
          scrolled ? 'opacity-70' : 'opacity-40'
        }`}
      />

      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark + unified royal crown */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0"
        >
          <SabaMark className="h-8 w-8 shrink-0" />
          <span>{SITE_CONFIG.companyName}</span>
        </a>

        {/* Zone 2: Single-line navigation with sliding gold indicator */}
        <nav
          ref={navRef}
          aria-label="التنقل الرئيسي"
          className="relative hidden md:flex items-center gap-5 lg:gap-7 py-2"
        >
          {HEADER_NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                ref={(el) => {
                  linkRefs.current[item.path] = el;
                }}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[color:var(--holo-primary)]'
                    : 'text-slate-700 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}

          {indicator.ready && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
                background:
                  'linear-gradient(to left, var(--holo-primary), var(--holo-secondary))',
                boxShadow: '0 0 10px var(--holo-shadow)',
              }}
              className="pointer-events-none absolute bottom-1 left-0 h-0.5 rounded-full transition-[transform,width] duration-300 ease-out"
            />
          )}
        </nav>

        {/* Zone 3: Palette switcher + Sound + Theme + compact launch + mobile drawer trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden xl:block">
            <AppLaunchButton
              label="إطلاق المنصة"
              onNavigate={onNavigate}
              className="!min-h-9 !rounded-lg !px-3.5 !py-1.5 !text-xs"
            />
          </div>
          <div className="hidden md:flex">
            <AccentPaletteToggle variant="dots" />
          </div>
          <div className="md:hidden">
            <AccentPaletteToggle variant="compact" />
          </div>
          <SoundToggle variant="compact" />
          <ThemeToggle preference={themePreference} onChange={onThemeChange} variant="compact" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-900/12 bg-white/75 text-[#0F172A] transition-colors hover:border-[color:var(--holo-primary)] dark:border-[color:var(--holo-border)] dark:bg-[#080E1C]/85 dark:text-[#F8FAFC] dark:hover:border-[color:var(--holo-primary)] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          style={{ borderBottomColor: 'var(--holo-border)' }}
          className="border-b border-slate-900/12 bg-[#EEF2F7] px-4 py-4 shadow-xl dark:bg-[#080E1C] md:hidden"
        >
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
            {[
              ...HEADER_NAV_ITEMS,
              {
                path: '/delete-account' as RoutePath,
                label: 'حذف الحساب والبيانات',
                footerLabel: 'حذف الحساب والبيانات',
              },
            ].map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'saba-cta-holo border'
                      : 'text-slate-800 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5'
                  }`}
                >
                  {item.path === '/delete-account' ? item.label : item.footerLabel}
                </a>
              );
            })}
          </nav>
          <div className="mt-4 space-y-3 border-t border-slate-900/10 pt-4 dark:border-white/10">
            <AppLaunchButton
              label={`إطلاق منصة ${SITE_CONFIG.appName}`}
              onNavigate={onNavigate}
              className="w-full"
            />
            <div className="space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">لوحة ألوان الهولوغرام</p>
              <AccentPaletteToggle variant="segmented" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">مظهر الموقع والصوت</p>
              <SoundToggle variant="pill" />
            </div>
            <div>
              <ThemeToggle
                preference={themePreference}
                onChange={onThemeChange}
                variant="segmented"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
