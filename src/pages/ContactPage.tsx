import { useMemo, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, ChevronDown, Copy, Mail, Send, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  buildMailtoUrl,
  formatContactMessageBody,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/siteLogic';
import { countMatchesInText } from '../utils/searchHighlight';
import { DocumentSearchBar } from '../components/DocumentSearchBar';
import { HudCorners } from '../components/HudCorners';
import { HighlightText } from '../components/HighlightText';

const FAQ_ITEMS = [
  {
    q: 'كيف تعمل الغرف الصوتية والصفوف الدراسية في مُلوك سَبَأ؟',
    a: 'تُتيح الغرف الصوتية والصفوف الدراسية حواراً وتعلّماً جماعياً منظماً بصوت أو صورة اختيارية. يملك المضيف والمشرفون أدوات لإدارة المتحدثين وكتم الصوت أو إخراج المخالفين وفق ميثاق الغرف والصفوف المعلن في صفحة الشروط.',
  },
  {
    q: 'هل يفتح التطبيق الميكروفون أو الكاميرا دون إذني؟',
    a: 'لا مطلقاً. لا يُطلب إذن الميكروفون أو الكاميرا إلا عند طلبك الصريح للمشاركة في غرفة صوتية أو صف دراسي أو بث، ويمكنك إيقافهما فوراً من داخل الغرفة أو الصف الدراسي أو سحب الصلاحية من إعدادات جهازك.',
  },
  {
    q: 'كيف أغيّر مظهر الموقع بين الداكن والفاتح؟',
    a: 'يتبع الموقع إعدادات جهازك تلقائياً عند أول زيارة. ويمكنك في أي وقت التبديل يدوياً بين «تلقائي» و«داكن» و«فاتح» من زر المظهر في الشريط العلوي أو في التذييل، ويُحفظ اختيارك في متصفحك.',
  },
  {
    q: 'كيف أحذف حسابي وبياناتي نهائياً؟',
    a: `يمكنك حذف حسابك مباشرةً من إعدادات تطبيق ${SITE_CONFIG.appName} أو بإرسال طلب من نفس بريدك المسجّل إلى ${SITE_CONFIG.supportEmail}. تجد الخطوات الكاملة في صفحة «حذف الحساب والبيانات».`,
  },
];

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactPage() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [messageCopied, setMessageCopied] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqQuery, setFaqQuery] = useState('');

  const { filteredFaqs, matchedFaqCount, totalFaqMatches } = useMemo(() => {
    const trimmed = faqQuery.trim();
    if (!trimmed) {
      return {
        filteredFaqs: FAQ_ITEMS.map((item, originalIndex) => ({
          item,
          originalIndex,
        })),
        matchedFaqCount: FAQ_ITEMS.length,
        totalFaqMatches: 0,
      };
    }

    let total = 0;
    const matched = FAQ_ITEMS.map((item, originalIndex) => {
      const count =
        countMatchesInText(item.q, trimmed) +
        countMatchesInText(item.a, trimmed);
      total += count;
      return { item, originalIndex, count };
    }).filter((entry) => entry.count > 0);

    return {
      filteredFaqs: matched.map(({ item, originalIndex }) => ({
        item,
        originalIndex,
      })),
      matchedFaqCount: matched.length,
      totalFaqMatches: total,
    };
  }, [faqQuery]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.supportEmail);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setEmailCopied(false);
    }
  };

  const formattedBody = formatContactMessageBody(values);
  const mailtoUrl = buildMailtoUrl(
    SITE_CONFIG.supportEmail,
    values.subject || `رسالة من موقع ${SITE_CONFIG.companyName}`,
    formattedBody,
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        `الموضوع: ${values.subject.trim()}\n\n${formattedBody}`,
      );
      setMessageCopied(true);
      window.setTimeout(() => setMessageCopied(false), 2000);
    } catch {
      setMessageCopied(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitted(false);
    setMessageCopied(false);
  };

  const { phone, address, commercialRegistration } = SITE_CONFIG.optionalDetails;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Digital Transparency Vault Support Header */}
      <div className="saba-hud-panel relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10">
        <HudCorners tone="mixed" />
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#047857]/30 bg-white/80 px-3 py-1 text-[#047857] dark:border-[#10E5A0]/35 dark:bg-[#04070F]/80 dark:text-[#10E5A0]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>خزنة الشفافية الرقمية</span>
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            الدعم الرسمي · {SITE_CONFIG.companyName}
          </span>
        </div>
        <h1 className="saba-metallic-heading mt-4 font-display text-3xl font-extrabold sm:text-4xl">
          الدعم والتواصل
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-8 text-slate-700 dark:text-slate-300">
          يسعد فريق {SITE_CONFIG.companyName} بتلقّي استفساراتك، اقتراحاتك، بلاغات الأمان، وطلبات الخصوصية عبر البريد الرسمي المعتمد.
        </p>
      </div>

      {/* Contact grid */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Official info */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-7 dark:border-white/10 dark:bg-[#080E1C]">
            <p className="text-xs font-semibold text-[#047857] dark:text-[#10B981]">
              البريد الرسمي للدعم
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <Mail className="h-5 w-5 shrink-0 text-[#8A680E] dark:text-[#D4AF37]" aria-hidden="true" />
              <span
                className="saba-tabular font-display text-lg font-bold text-[#0F172A] sm:text-xl dark:text-[#F8FAFC]"
                dir="ltr"
              >
                {SITE_CONFIG.supportEmail}
              </span>
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              يُرجى المراسلة من بريدك المسجّل عند الاستفسار عن حسابك أو تقديم طلب حذف بيانات.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-900/15 px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:text-[#F8FAFC] dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] whitespace-nowrap cursor-pointer"
              >
                {emailCopied ? (
                  <>
                    <Check className="h-4 w-4 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                    <span>تم نسخ البريد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>نسخ البريد</span>
                  </>
                )}
              </button>
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67] whitespace-nowrap"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>فتح تطبيق البريد</span>
              </a>
            </div>

            {(phone || address || commercialRegistration) && (
              <div className="mt-6 space-y-2 border-t border-slate-900/10 pt-5 text-sm text-slate-700 dark:border-white/10 dark:text-slate-300">
                {address && <p>العنوان الرسمي: {address}</p>}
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
                    السجل التجاري:{' '}
                    <span className="saba-tabular">{commercialRegistration}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-white/10 dark:bg-[#080E1C]">
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            نموذج المراسلة
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            يتحقق النموذج من بياناتك ويُجهّز رسالة جاهزة للإرسال مباشرةً عبر تطبيق البريد الإلكتروني دون تخزينها في قاعدة بيانات.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-[#047857]/30 bg-[#F4FBF8] p-6 dark:border-[#059669]/35 dark:bg-[#0D1E1D]">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#047857] dark:text-[#34D399]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    رسالتك جاهزة للإرسال
                  </h3>
                  <p className="mt-1.5 text-sm leading-7 text-slate-700 dark:text-slate-200">
                    تم التحقق من جميع الحقول بنجاح، يا {values.name.trim()}. اضغط على الزر أدناه لفتح تطبيق البريد وإرسال الرسالة مباشرةً إلى{' '}
                    <span dir="ltr" className="saba-tabular font-semibold">
                      {SITE_CONFIG.supportEmail}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={mailtoUrl}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67] whitespace-nowrap"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>إرسال عبر تطبيق البريد</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-900/15 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#8A680E] dark:border-white/15 dark:bg-[#080E1C] dark:text-[#F8FAFC] whitespace-nowrap cursor-pointer"
                >
                  {messageCopied ? (
                    <>
                      <Check className="h-4 w-4 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                      <span>تم نسخ نص الرسالة</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>نسخ نص الرسالة</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-11 items-center px-3 py-2 text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white cursor-pointer"
                >
                  كتابة رسالة جديدة
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={values.name}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="مثال: خالد الحميري"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className="min-h-11 w-full rounded-lg border border-slate-900/15 bg-[#F8F6F1] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#D4AF37]"
                  />
                  {errors.name && (
                    <p id="contact-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    البريد الإلكتروني
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    dir="ltr"
                    value={values.email}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className="min-h-11 w-full rounded-lg border border-slate-900/15 bg-[#F8F6F1] px-3.5 py-2.5 text-left text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#D4AF37]"
                  />
                  {errors.email && (
                    <p id="contact-email-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  الموضوع
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={values.subject}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, subject: e.target.value }));
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  placeholder="مثال: استفسار حول الغرف الصوتية والصفوف الدراسية"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className="min-h-11 w-full rounded-lg border border-slate-900/15 bg-[#F8F6F1] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#D4AF37]"
                />
                {errors.subject && (
                  <p id="contact-subject-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  الرسالة
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, message: e.target.value }));
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="اكتب تفاصيل استفسارك أو ملاحظتك بوضوح..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full rounded-lg border border-slate-900/15 bg-[#F8F6F1] px-3.5 py-2.5 text-sm leading-7 text-[#0F172A] placeholder:text-slate-400 focus:border-[#8A680E] dark:border-white/15 dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#D4AF37]"
                />
                {errors.message && (
                  <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67] cursor-pointer"
              >
                <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>تجهيز وإرسال الرسالة</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* FAQ Accordion */}
      <section aria-labelledby="faq-heading" className="mt-16 border-t border-slate-900/10 pt-14 dark:border-white/10">
        <div className="max-w-3xl">
          <h2
            id="faq-heading"
            className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]"
          >
            الأسئلة الشائعة والمساعدة
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            ابحث فوراً داخل إجابات المساعدة أو استعرض الأسئلة مباشرةً.
          </p>

          <div className="mt-5">
            <DocumentSearchBar
              query={faqQuery}
              onQueryChange={setFaqQuery}
              totalSections={FAQ_ITEMS.length}
              matchedSections={matchedFaqCount}
              totalMatches={totalFaqMatches}
              itemLabel="سؤال"
              placeholder="ابحث في المساعدة والأسئلة الشائعة (مثال: الميكروفون، المظهر، حذف)..."
              containerId="faq-help-list"
            />
          </div>

          <div id="faq-help-list" className="mt-6">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-slate-900/10 bg-white p-8 text-center dark:border-white/10 dark:bg-[#080E1C]">
                <p className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  لا توجد أسئلة مطابقة لبحثك
                </p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  يمكنك مراسلتنا مباشرةً عبر نموذج التواصل أعلاه وسيساعدك فريق الدعم.
                </p>
                <button
                  type="button"
                  onClick={() => setFaqQuery('')}
                  className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-[#F8FAFC] dark:bg-[#D4AF37] dark:text-[#0B1120] cursor-pointer"
                >
                  عرض جميع الأسئلة
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-900/10 rounded-2xl border border-slate-900/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-[#080E1C]">
                {filteredFaqs.map(({ item, originalIndex }) => {
                  const isSearching = faqQuery.trim().length > 0;
                  const isOpen = isSearching || openFaqIndex === originalIndex;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenFaqIndex(
                            openFaqIndex === originalIndex ? null : originalIndex,
                          )
                        }
                        className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-right font-display text-base font-bold text-[#0F172A] transition-colors hover:text-[#8A680E] sm:px-6 dark:text-[#F8FAFC] dark:hover:text-[#D4AF37] cursor-pointer"
                      >
                        <span>
                          <HighlightText text={item.q} query={faqQuery} />
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-sm leading-8 text-slate-600 sm:px-6 sm:text-base dark:text-slate-300">
                          <HighlightText text={item.a} query={faqQuery} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
