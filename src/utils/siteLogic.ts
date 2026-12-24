import type { RoutePath } from '../config/siteConfig';

export type ThemePreference = 'system' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const VALID_ROUTES: readonly RoutePath[] = [
  '/',
  '/about',
  '/translate',
  '/visitors',
  '/privacy',
  '/terms',
  '/delete-account',
  '/contact',
  '/admin',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * تطبيع مسار الصفحة وضمان إرجاع مسار مدعوم دائماً.
 */
export function normalizeRoutePath(rawPathname: string): RoutePath {
  const cleaned = rawPathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.includes(cleaned as RoutePath)) {
    return cleaned as RoutePath;
  }
  return '/';
}

/**
 * تحديد المظهر الفعلي بناءً على اختيار المستخدم وتفضيل النظام.
 */
export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * التحقق الآمن من قيمة المظهر المحفوظة في localStorage.
 */
export function parseThemePreference(raw: string | null | undefined): ThemePreference {
  if (raw === 'dark' || raw === 'light' || raw === 'system') {
    return raw;
  }
  return 'system';
}

/**
 * التحقق من صحة حقول نموذج التواصل وإرجاع رسائل خطأ عربية واضحة.
 */
export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = 'يرجى إدخال اسم لا يقل عن حرفين.';
  } else if (name.length > 100) {
    errors.name = 'الاسم طويل جداً، يرجى اختصاره لأقل من 100 حرف.';
  }

  if (!email) {
    errors.email = 'يرجى إدخال بريدك الإلكتروني.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'يرجى إدخال عنوان بريد إلكتروني صحيح.';
  }

  if (subject.length < 3) {
    errors.subject = 'يرجى كتابة موضوع واضح لا يقل عن 3 أحرف.';
  } else if (subject.length > 140) {
    errors.subject = 'الموضوع طويل جداً، يرجى اختصاره لأقل من 140 حرفاً.';
  }

  if (message.length < 10) {
    errors.message = 'يرجى كتابة رسالة لا تقل عن 10 أحرف لنتمكن من مساعدتك.';
  } else if (message.length > 2500) {
    errors.message = 'الرسالة تتجاوز الحد المسموح (2500 حرف).';
  }

  return errors;
}

/**
 * بناء رابط mailto مشفّر بأمان مع الحفاظ على النص العربي.
 */
export function buildMailtoUrl(
  recipient: string,
  subject: string,
  body: string,
): string {
  const safeRecipient = recipient.trim();
  const query = [
    `subject=${encodeURIComponent(subject.trim())}`,
    `body=${encodeURIComponent(body.trim())}`,
  ].join('&');
  return `mailto:${safeRecipient}?${query}`;
}

/**
 * تجهيز نص رسالة التواصل الكامل لإرساله بالبريد أو نسخه.
 */
export function formatContactMessageBody(values: ContactFormValues): string {
  return [
    'السلام عليكم ورحمة الله، فريق دعم شركة سبأ:',
    '',
    values.message.trim(),
    '',
    '---',
    `الاسم: ${values.name.trim()}`,
    `البريد الإلكتروني للرد: ${values.email.trim()}`,
  ].join('\n');
}

/**
 * التحقق من صلاحية رابط خارجي اختياري (http/https فقط).
 */
export function isSafeExternalUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
