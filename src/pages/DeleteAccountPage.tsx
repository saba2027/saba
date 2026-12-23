import { useMemo, useState } from 'react';
import { Check, Copy, Mail, Trash2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { buildMailtoUrl } from '../utils/siteLogic';
import {
  LegalDocumentLayout,
  type TocItem,
} from '../components/LegalDocumentLayout';
import { DocumentSearchBar } from '../components/DocumentSearchBar';
import { HighlightText } from '../components/HighlightText';
import { countMatchesInText } from '../utils/searchHighlight';

const DELETE_EMAIL_SUBJECT = `طلب حذف الحساب والبيانات — تطبيق ${SITE_CONFIG.appName}`;
const DELETE_EMAIL_BODY = [
  'السلام عليكم فريق دعم شركة سبأ،',
  '',
  `أرغب في حذف حسابي وجميع البيانات المرتبطة به في تطبيق «${SITE_CONFIG.appName}» بشكل نهائي.`,
  '',
  'الاسم الظاهر في الحساب: (اكتب الاسم هنا)',
  'البريد الإلكتروني المسجّل: (أرسل الرسالة من نفس هذا البريد)',
  '',
  'أؤكد رغبتي النهائية في إتمام الحذف.',
].join('\n');

const IN_APP_STEPS = [
  'سجّل الدخول إلى حسابك في تطبيق مُلوك سَبَأ.',
  'افتح صفحة «الملف الشخصي» ثم انتقل إلى «الإعدادات».',
  'اختر قسم «الحساب والخصوصية» ثم اضغط على «حذف الحساب».',
  'اقرأ ملخص الحذف النهائي ثم أعد تأكيد رغبتك أو هويتك لإتمام العملية.',
  'سيتم تسجيل خروجك فوراً والبدء في إزالة بيانات حسابك المرتبطة.',
];

const DELETED_ITEMS = [
  'سجل المصادقة في Firebase Authentication (البريد ومعرّف الدخول).',
  'بيانات الملف الشخصي (الاسم الظاهر، الصورة، النبذة، التفضيلات).',
  'المنشورات واللوحات الفنية المرتبطة بالحساب حسب هيكل الحذف الكامل.',
  'إشعارات الحساب ورموز الجلسات النشطة.',
];

const RETENTION_ITEMS = [
  'سجلات الأمان أو البلاغات المرتبطة بمخالفات جسيمة عند وجود التزام قانوني أو حماية للمجتمع، وتكون غير مرتبطة بهوية علنية.',
  'النسخ الاحتياطية الآلية المشفّرة التي تُمسح تلقائياً عند انتهاء دورتها الزمنية.',
  'لا يُحتفظ بأي بيانات لأغراض التسويق أو الإعلان.',
];

const IN_APP_INTRO = `إذا كان بإمكانك تسجيل الدخول إلى حسابك في تطبيق «${SITE_CONFIG.appName}»، اتبع الخطوات التالية:`;
const BY_EMAIL_INTRO =
  'إذا تعذّر عليك الدخول إلى التطبيق أو فضّلت تقديم طلب رسمي، يمكنك مراسلتنا من نفس البريد الإلكتروني المسجّل في حسابك للتحقق من ملكية الحساب وحماية بياناتك من أي طلب غير مصرح به:';
const TIMELINE_TEXT = `الحذف المباشر من داخل التطبيق يوقف الحساب فوراً ويبدأ إزالة البيانات المرتبطة مباشرةً. أما الطلبات المرسلة بالبريد الإلكتروني فتُنفّذ خلال ${SITE_CONFIG.deletionWindowText}. وبعد إتمام الحذف لا يمكن استعادة الحساب أو البيانات المحذوفة.`;

const BASE_SECTIONS = [
  {
    id: 'in-app',
    title: 'الطريقة الأولى: الحذف المباشر من داخل التطبيق',
    texts: [IN_APP_INTRO, ...IN_APP_STEPS],
  },
  {
    id: 'by-email',
    title: 'الطريقة الثانية: طلب الحذف عبر البريد الرسمي',
    texts: [BY_EMAIL_INTRO, SITE_CONFIG.supportEmail, DELETE_EMAIL_SUBJECT],
  },
  {
    id: 'what-is-deleted',
    title: 'البيانات التي تُحذف وما قد يُحتفظ به مؤقتاً',
    texts: [
      'بيانات تُحذف نهائياً',
      ...DELETED_ITEMS,
      'استثناءات احتفاظ محدودة (إن وجدت)',
      ...RETENTION_ITEMS,
    ],
  },
  {
    id: 'timeline',
    title: 'المهلة المتوقعة للتنفيذ',
    texts: [TIMELINE_TEXT],
  },
];

export function DeleteAccountPage() {
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const mailtoHref = buildMailtoUrl(
    SITE_CONFIG.supportEmail,
    DELETE_EMAIL_SUBJECT,
    DELETE_EMAIL_BODY,
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.supportEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const { toc, sectionCounts, matchedSections, totalMatches } = useMemo(() => {
    const counts: Record<string, number> = {};
    let matched = 0;
    let total = 0;
    const tocList: TocItem[] = BASE_SECTIONS.map((s) => {
      const c = searchQuery.trim()
        ? countMatchesInText(s.title, searchQuery) +
          s.texts.reduce((acc, t) => acc + countMatchesInText(t, searchQuery), 0)
        : 0;
      counts[s.id] = c;
      if (c > 0) matched += 1;
      total += c;
      return { id: s.id, title: s.title, matchCount: c };
    });
    return {
      toc: tocList,
      sectionCounts: counts,
      matchedSections: matched,
      totalMatches: total,
    };
  }, [searchQuery]);

  const hasQuery = searchQuery.trim().length > 0;
  const shouldShow = (id: string) => !hasQuery || sectionCounts[id] > 0;

  return (
    <LegalDocumentLayout
      kicker="حقوق المستخدم والامتثال"
      title={`حذف الحساب والبيانات — تطبيق ${SITE_CONFIG.appName}`}
      summary={`تتيح لك ${SITE_CONFIG.companyName} حذف حسابك والبيانات المرتبطة به في تطبيق «${SITE_CONFIG.appName}» بسهولة وشفافية، سواء مباشرةً من داخل التطبيق أو عبر طلب رسمي بالبريد الإلكتروني.`}
      toc={toc}
      articleId="delete-account-content"
      searchSlot={
        <DocumentSearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          totalSections={BASE_SECTIONS.length}
          matchedSections={matchedSections}
          totalMatches={totalMatches}
          placeholder="ابحث في خطوات حذف الحساب (مثال: الإعدادات، البريد، المهلة)..."
          containerId="delete-account-content"
        />
      }
    >
      {hasQuery && matchedSections === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 bg-white p-8 text-center dark:border-white/10 dark:bg-[#080E1C]">
          <p className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            لم يتم العثور على بنود مطابقة
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            لا توجد نتائج تطابق «{searchQuery.trim()}» في صفحة حذف الحساب والبيانات.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[#0F172A] px-5 py-2 text-sm font-semibold text-[#F8FAFC] dark:bg-[#D4AF37] dark:text-[#0B1120] cursor-pointer"
          >
            عرض جميع البنود
          </button>
        </div>
      ) : (
        <>
          {shouldShow('in-app') && (
            <section
              id="in-app"
              className="scroll-mt-24 rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]"
            >
              <div className="flex items-baseline gap-3">
                <span className="saba-tabular font-display text-sm font-bold text-[#8A680E] dark:text-[#D4AF37]">
                  01
                </span>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  <HighlightText
                    text="الطريقة الأولى: الحذف المباشر من داخل التطبيق"
                    query={searchQuery}
                  />
                </h2>
              </div>
              <p className="mt-3 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300">
                <HighlightText text={IN_APP_INTRO} query={searchQuery} />
              </p>
              <ol className="mt-5 space-y-3 text-sm leading-7 text-slate-700 sm:text-base dark:text-slate-300">
                {IN_APP_STEPS.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-900/8 bg-[#F8F6F1] px-4 py-3 dark:border-white/8 dark:bg-[#0B1120]"
                  >
                    <span className="saba-tabular mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-xs font-bold text-[#F8FAFC] dark:bg-[#D4AF37] dark:text-[#0B1120]">
                      {idx + 1}
                    </span>
                    <span>
                      <HighlightText text={step} query={searchQuery} />
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {shouldShow('by-email') && (
            <section
              id="by-email"
              className="scroll-mt-24 rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]"
            >
              <div className="flex items-baseline gap-3">
                <span className="saba-tabular font-display text-sm font-bold text-[#8A680E] dark:text-[#D4AF37]">
                  02
                </span>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  <HighlightText
                    text="الطريقة الثانية: طلب الحذف عبر البريد الرسمي"
                    query={searchQuery}
                  />
                </h2>
              </div>
              <p className="mt-3 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300">
                <HighlightText text={BY_EMAIL_INTRO} query={searchQuery} />
              </p>

              <div className="mt-5 rounded-xl border border-slate-900/10 bg-[#F8F6F1] p-5 dark:border-white/10 dark:bg-[#0B1120]">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  البريد الرسمي لاستقبال طلبات حذف الحساب
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <span
                    className="saba-tabular font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                    dir="ltr"
                  >
                    <HighlightText
                      text={SITE_CONFIG.supportEmail}
                      query={searchQuery}
                    />
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:bg-[#080E1C] dark:text-[#F8FAFC] dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] whitespace-nowrap cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>نسخ البريد</span>
                        </>
                      )}
                    </button>
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67] whitespace-nowrap"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إرسال طلب حذف جاهز</span>
                    </a>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-400">
                  عنوان الرسالة المقترح:{' '}
                  <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                    <HighlightText
                      text={DELETE_EMAIL_SUBJECT}
                      query={searchQuery}
                    />
                  </span>
                </p>
              </div>
            </section>
          )}

          {shouldShow('what-is-deleted') && (
            <section
              id="what-is-deleted"
              className="scroll-mt-24 rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]"
            >
              <div className="flex items-baseline gap-3">
                <span className="saba-tabular font-display text-sm font-bold text-[#8A680E] dark:text-[#D4AF37]">
                  03
                </span>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  <HighlightText
                    text="البيانات التي تُحذف وما قد يُحتفظ به مؤقتاً"
                    query={searchQuery}
                  />
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#047857]/25 bg-[#F4FBF8] p-5 dark:border-[#059669]/30 dark:bg-[#0D1E1D]">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-[#047857] dark:text-[#34D399]">
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <HighlightText
                        text="بيانات تُحذف نهائياً"
                        query={searchQuery}
                      />
                    </span>
                  </div>
                  <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm leading-7 text-slate-700 dark:text-slate-200">
                    {DELETED_ITEMS.map((item, idx) => (
                      <li key={idx}>
                        <HighlightText text={item} query={searchQuery} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-900/10 bg-[#F8F6F1] p-5 dark:border-white/10 dark:bg-[#0B1120]">
                  <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    <HighlightText
                      text="استثناءات احتفاظ محدودة (إن وجدت)"
                      query={searchQuery}
                    />
                  </h3>
                  <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    {RETENTION_ITEMS.map((item, idx) => (
                      <li key={idx}>
                        <HighlightText text={item} query={searchQuery} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {shouldShow('timeline') && (
            <section
              id="timeline"
              className="scroll-mt-24 rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]"
            >
              <div className="flex items-baseline gap-3">
                <span className="saba-tabular font-display text-sm font-bold text-[#8A680E] dark:text-[#D4AF37]">
                  04
                </span>
                <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  <HighlightText
                    text="المهلة المتوقعة للتنفيذ"
                    query={searchQuery}
                  />
                </h2>
              </div>
              <p className="mt-4 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300">
                <HighlightText text={TIMELINE_TEXT} query={searchQuery} />
              </p>
            </section>
          )}
        </>
      )}
    </LegalDocumentLayout>
  );
}
