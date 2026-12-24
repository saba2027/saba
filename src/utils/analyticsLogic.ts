export const ADMIN_EMAIL = 'ipsf.cga@gmail.com';
export const SESSION_ID_KEY = 'saba-visitor-session-id';
export const VISIT_COUNTED_KEY = 'saba-visit-counted';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type AuthProviderId = 'none' | 'google.com' | 'apple.com';

/**
 * تحقق صارم من صلاحية المشرف: البريد الرسمي + توثيق البريد + تسجيل الدخول عبر Google حصراً.
 */
export function isVerifiedGoogleAdmin(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined,
  providerId: string | null | undefined,
): boolean {
  if (emailVerified !== true) return false;
  if (providerId !== 'google.com') return false;
  if (typeof email !== 'string') return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

/**
 * تصنيف نوع الجهاز من عرض الشاشة دون تخزين بصمة متصفح أو بيانات شخصية.
 */
export function detectDeviceType(viewportWidth: number): DeviceType {
  if (viewportWidth < 640) return 'mobile';
  if (viewportWidth < 1024) return 'tablet';
  return 'desktop';
}

/**
 * تحويل رمز الدولة ISO-3166 (حرفان) إلى علم تعبيري أو رمز عالمي عند عدم التوفر.
 */
export function countryCodeToFlag(code: string): string {
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized) || normalized === 'ZZ' || normalized === 'XX') {
    return '🌐';
  }
  const offset = 127397;
  return String.fromCodePoint(
    normalized.charCodeAt(0) + offset,
    normalized.charCodeAt(1) + offset,
  );
}

/**
 * اسم الدولة بالعربية باستخدام واجهة المتصفح القياسية Intl.DisplayNames.
 */
export function getCountryDisplayName(code: string): string {
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized) || normalized === 'ZZ' || normalized === 'XX') {
    return 'غير محدد (اتصال محلي أو مباشر)';
  }
  try {
    const display = new Intl.DisplayNames(['ar'], { type: 'region' });
    const label = display.of(normalized);
    if (label && label !== normalized) {
      return label;
    }
  } catch {
    // fallback below
  }
  return normalized;
}

/**
 * إضافة مسار إلى قائمة الصفحات المُزارة مع منع التكرار وضبط الحد الأقصى.
 */
export function appendBoundedUnique(
  existingList: readonly string[],
  nextItem: string,
  maxItems = 15,
): string[] {
  const clean = nextItem.trim().slice(0, 64);
  if (!clean) return [...existingList].slice(0, maxItems);
  const deduped = existingList.filter((item) => item !== clean);
  deduped.push(clean);
  if (deduped.length > maxItems) {
    return deduped.slice(deduped.length - maxItems);
  }
  return deduped;
}

/**
 * توليد معرّف جلسة عشوائي آمن ومطابق لقيود قواعد Firestore.
 */
export function generateSessionId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  return `s_${randomPart}`.slice(0, 48);
}

/**
 * تنظيف لغة المتصفح إلى رمز قصير مطابق لقواعد قاعدة البيانات.
 */
export function normalizePreferredLang(rawLang: string | null | undefined): string {
  if (!rawLang) return 'ar';
  const cleaned = rawLang.trim().toLowerCase().replace(/[^a-z-]/g, '').slice(0, 16);
  return cleaned.length >= 2 ? cleaned : 'ar';
}
