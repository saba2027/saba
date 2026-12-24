import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import {
  FOOTER_LEGAL_ITEMS,
  HEADER_NAV_ITEMS,
  SITE_CONFIG,
  type RoutePath,
} from '../config/siteConfig';
import { isSafeExternalUrl, type ThemePreference } from '../utils/siteLogic';
import { SabaMark } from './SabaMark';
import { ThemeToggle } from './ThemeToggle';
import { SoundToggle } from './SoundToggle';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onNavigate: (path: RoutePath) => void;
  themePreference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

const SOCIAL_LABELS: { key: keyof typeof SITE_CONFIG.socialLinks; label: string }[] = [
  { key: 'x', label: 'منصة X' },
  { key: 'instagram', label: 'إنستغرام' },
  { key: 'youtube', label: 'يوتيوب' },
  { key: 'telegram', label: 'تيليجرام' },
  { key: 'linkedin', label: 'لينكدإن' },
];

export function Footer({ onNavigate, themePreference, onThemeChange }: FooterProps) {
  const [copied, setCopied] = useState(false);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath,
  ) => {
    event.preventDefault();
    onNavigate(path);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.supportEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const activeSocials = SOCIAL_LABELS.filter((item) =>
    isSafeExternalUrl(SITE_CONFIG.socialLinks[item.key]),
  );

  const { phone, address, commercialRegistration } = SITE_CONFIG.optionalDetails;

  return (
    <footer
      style={{ borderTopColor: 'var(--holo-border)' }}
      className="mt-20 border-t border-slate-900/10 bg-white/80 backdrop-blur-xl dark:bg-[#080E1C]/88"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              <SabaMark className="h-7 w-7" />
              <span>{SITE_CONFIG.companyName}</span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-600 dark:text-slate-300">
              الجهة المطوّرة لتطبيق «{SITE_CONFIG.appName}»: منصة عربية للتواصل الهادف، الغرف الصوتية والصفوف الدراسية، اللوحات الفنية، والمنشورات بوقار وخصوصية.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[#8A680E] hover:underline dark:text-[#D4AF37]"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="saba-tabular" dir="ltr">
                  {SITE_CONFIG.supportEmail}
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="نسخ البريد الرسمي للدعم"
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-900/12 px-2 py-1 text-xs text-slate-700 transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:text-slate-300 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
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
            {(phone || address || commercialRegistration) && (
              <div className="mt-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                {address && <p>العنوان: {address}</p>}
                {phone && (
                  <p>
                    الهاتف:{' '}
                    <span dir="ltr" className="saba-tabular">
                      {phone}
                    </span>
                  </p>
                )}
                {commercialRegistration && (
                  <p>
                    السجل التجاري: <span className="saba-tabular">{commercialRegistration}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Primary pages */}
          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              صفحات الموقع
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {HEADER_NAV_ITEMS.filter((item) => item.path !== '/privacy' && item.path !== '/terms').map(
                (item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(e, item.path)}
                      className="text-slate-600 transition-colors hover:text-[#8A680E] dark:text-slate-300 dark:hover:text-[#D4AF37]"
                    >
                      {item.footerLabel}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Legal & safety pages */}
          <div className="md:col-span-4">
            <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              السياسات وحقوق المستخدم
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_LEGAL_ITEMS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className="text-slate-600 transition-colors hover:text-[#8A680E] dark:text-slate-300 dark:hover:text-[#D4AF37]"
                  >
                    {item.footerLabel}
                  </a>
                </li>
              ))}
            </ul>
            {activeSocials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-4 text-xs">
                {activeSocials.map((item) => (
                  <a
                    key={item.key}
                    href={SITE_CONFIG.socialLinks[item.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-slate-600 hover:text-[#8A680E] dark:text-slate-300 dark:hover:text-[#D4AF37]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-900/10 pt-6 sm:flex-row sm:items-center dark:border-white/10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span>
              © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.companyName}. جميع الحقوق محفوظة.
            </span>
            <span aria-hidden="true">·</span>
            <span>آخر تحديث للسياسات: {SITE_CONFIG.policiesUpdatedAt}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SoundToggle variant="pill" />
            <PWAInstallButton />
            <ThemeToggle
              preference={themePreference}
              onChange={onThemeChange}
              variant="segmented"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
