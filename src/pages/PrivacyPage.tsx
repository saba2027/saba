import { useMemo, useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { SITE_CONFIG, type RoutePath } from '../config/siteConfig';
import {
  LegalDocumentLayout,
  type TocItem,
} from '../components/LegalDocumentLayout';
import { DocumentSearchBar } from '../components/DocumentSearchBar';
import { HighlightText } from '../components/HighlightText';
import { countMatchesInText } from '../utils/searchHighlight';

interface PrivacyPageProps {
  onNavigate: (path: RoutePath) => void;
}

interface PolicyBullet {
  label?: string;
  text: string;
}

interface PolicySectionData {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: PolicyBullet[];
  hasContactActions?: boolean;
  hasDeleteLink?: boolean;
}

const SECTIONS: PolicySectionData[] = [
  {
    id: 'intro',
    number: '01',
    title: 'مقدمة ونطاق السياسة',
    paragraphs: [
      `تحترم ${SITE_CONFIG.companyName} خصوصية كل مستخدم لتطبيق «${SITE_CONFIG.appName}» وموقعه الرسمي. تنطبق هذه السياسة على جميع الخدمات التي يوفرها التطبيق، بما في ذلك إنشاء الحسابات، التواصل والرسائل، الغرف الصوتية والصفوف الدراسية، اللوحات الفنية، والمنشورات.`,
      'باستخدامك للتطبيق فإنك تقر باطلاعك على هذه السياسة وموافقتك على جمع البيانات ومعالجتها بالقدر اللازم فقط لتقديم الخدمة وحماية المجتمع.',
    ],
  },
  {
    id: 'data-collected',
    number: '02',
    title: 'البيانات التي نجمعها',
    paragraphs: ['نجمع فئات محددة وواضحة من البيانات بحسب استخدامك الفعلي للتطبيق:'],
    bullets: [
      {
        label: 'بيانات الحساب الأساسية عند التسجيل الاختياري (Google أو Apple فقط):',
        text: 'مثل الاسم الظاهر، عنوان البريد الإلكتروني، ومعرّف الحساب الفريد، وصورة الملف الشخصي الاختيارية. يمكنك تصفح الموقع كاملاً دون إنشاء حساب.',
      },
      {
        label: 'المحتوى الذي ينشره المستخدم:',
        text: 'مثل المنشورات، التعليقات، اللوحات الفنية، وبيانات الغرف الصوتية والصفوف الدراسية التي تنشئها أو تشارك فيها طوعاً.',
      },
      {
        label: 'إحصائيات الزيارات وتوزيع الدول بشفافية:',
        text: 'نسجّل عدداً تجميعياً للزيارات وتوزيع الدول التقريبي (استناداً إلى ترويسة الشبكة فقط عند توفرها دون حفظ عنوان IP الخام أو بيانات هوية الزائر)، وتُعرض الإحصائيات العامة بشفافية في صفحة عدد الزوار.',
      },
      {
        label: 'خدمات الترجمة الذكية:',
        text: 'تُرسل النصوص التي تختار ترجمتها عبر اتصال خادم مشفّر لتوليد الترجمة فقط، ولا تُحفظ تلقائياً إلا في سجلّك الخاص إذا كنت مسجّل الدخول.',
      },
      {
        label: 'بيانات التشغيل الأساسية:',
        text: 'معلومات تقنية ضرورية مثل نوع الجهاز أو المتصفح، إعدادات اللغة والمظهر، وسجلات الأخطاء التقنية المحدودة لضمان استقرار التطبيق ومنع الأعطال.',
      },
    ],
  },
  {
    id: 'data-usage',
    number: '03',
    title: 'كيفية استخدام البيانات',
    paragraphs: ['تُستخدم البيانات التي نجمعها للأغراض التالية حصراً:'],
    bullets: [
      { text: 'تشغيل حسابك الشخصي وإتاحة الدخول الآمن إلى التطبيق ومزامنة تفضيلاتك.' },
      { text: 'تمكين ميزات التواصل، الغرف الصوتية والصفوف الدراسية، الرسائل، اللوحات الفنية، والمنشورات.' },
      { text: 'منع الإساءة، الحسابات الوهمية، السبام، ومراجعة البلاغات لحماية سلامة المجتمع.' },
      { text: 'تحسين استقرار التطبيق وسرعة أدائه وإصلاح الأعطال التقنية عند حدوثها.' },
    ],
  },
  {
    id: 'storage-security',
    number: '04',
    title: 'تخزين البيانات وحمايتها',
    paragraphs: [
      `تعتمد ${SITE_CONFIG.companyName} على خدمات سحابية موثوقة هي Cloud Firestore و Firebase Authentication لإدارة المصادقة وحفظ بيانات التطبيق.`,
    ],
    bullets: [
      { text: 'يتم تشفير الاتصال بين جهازك والخوادم باستخدام بروتوكولات نقل آمنة (HTTPS/TLS).' },
      { text: 'تُطبّق قواعد صلاحيات دقيقة على قاعدة البيانات لضمان أن كل مستخدم لا يصل إلا إلى البيانات المسموح له بها فقط.' },
      { text: 'لا نطلب منك ولا نخزّن كلمات مرورك بصيغة نصية مقروءة.' },
      { text: 'الرسائل مشفّرة ولا نحتفظ بمحتواها.' },
    ],
  },
  {
    id: 'optional-permissions',
    number: '05',
    title: 'الأذونات الاختيارية (الميكروفون والكاميرا)',
    paragraphs: [
      `لا يفعّل تطبيق «${SITE_CONFIG.appName}» الميكروفون أو الكاميرا تلقائياً أو في الخلفية مطلقاً.`,
    ],
    bullets: [
      { text: 'يُطلب إذن الميكروفون أو الكاميرا فقط عند اختيارك الصريح للمشاركة الصوتية أو المرئية في غرفة صوتية أو صف دراسي أو بث.' },
      { text: 'يمكنك كتم الصوت أو إيقاف الكاميرا فوراً من داخل الغرفة أو الصف الدراسي، كما يمكنك سحب الإذن كلياً من إعدادات جهازك أو متصفحك في أي وقت.' },
      { text: 'رفض هذه الأذونات لا يمنعك من تصفح المنشورات أو اللوحات الفنية أو الاستماع للغرف الصوتية والصفوف الدراسية المتاحة.' },
    ],
  },
  {
    id: 'no-selling',
    number: '06',
    title: 'عدم بيع البيانات لأي طرف ثالث',
    paragraphs: [
      `تلتزم ${SITE_CONFIG.companyName} التزاماً قاطعاً بعدم بيع بيانات المستخدمين الشخصية أو تأجيرها أو المتاجرة بها مع أي جهة إعلانية أو طرف ثالث.`,
      'تقتصر أي مشاركة تقنية للبيانات على مزودي البنية التحتية السحابية اللازمة لتشغيل التطبيق (مثل خدمات Firebase) وبالقدر الضروري لتأدية الخدمة، أو عند وجود التزام قانوني رسمي وواجب النفاذ.',
    ],
  },
  {
    id: 'user-rights',
    number: '07',
    title: 'حقوق المستخدم',
    paragraphs: ['يتمتع كل مستخدم بالحقوق التالية بشأن بياناته الشخصية:'],
    bullets: [
      {
        label: 'حق الوصول:',
        text: 'الاطّلاع على البيانات الأساسية المرتبطة بحسابك داخل التطبيق أو عبر طلب رسمي.',
      },
      {
        label: 'حق التعديل:',
        text: 'تحديث اسمك الظاهر ومعلومات ملفك الشخصي ومحتواك المنشور.',
      },
      {
        label: 'حق التصدير:',
        text: 'طلب نسخة من بيانات حسابك الأساسية عبر مراسلة الدعم الرسمي.',
      },
      {
        label: 'حق الحذف:',
        text: 'حذف حسابك وبياناتك نهائياً من داخل التطبيق أو عبر صفحة حذف الحساب والبيانات.',
      },
    ],
    hasDeleteLink: true,
  },
  {
    id: 'minors-safety',
    number: '08',
    title: 'حماية القاصرين ومنع المحتوى الضار',
    paragraphs: [
      `لا يُوجَّه تطبيق «${SITE_CONFIG.appName}» للأطفال دون السن القانونية المسموح بها لاستخدام منصات التواصل في بلد إقامتهم. وإذا علمنا بإنشاء حساب لقاصر بالمخالفة لهذه السياسة، فسنبادر إلى مراجعته وتعطيله وحذف بياناته وفق الأصول.`,
      'كما نحظر تماماً أي محتوى ينطوي على استغلال القاصرين أو إيذائهم أو التحريض على العنف أو الكراهية أو الاحتيال، ونستجيب لبلاغات الأمان بأولوية قصوى.',
    ],
  },
  {
    id: 'updates',
    number: '09',
    title: 'التعديلات على السياسة',
    paragraphs: [
      'قد نحدّث سياسة الخصوصية هذه من وقت لآخر لمواكبة تطوير مزايا التطبيق أو المتطلبات التنظيمية. عند إجراء أي تعديل جوهري، نُحدّث تاريخ «آخر تحديث» الظاهر في أعلى هذه الصفحة وأسفل الموقع، وقد نعرض إشعاراً واضحاً داخل التطبيق عند الحاجة.',
    ],
  },
  {
    id: 'privacy-contact',
    number: '10',
    title: 'التواصل بشأن الخصوصية',
    paragraphs: [
      'إذا كانت لديك أي أسئلة أو طلبات متعلقة بخصوصيتك أو ممارسة حقوقك على بياناتك، يمكنك مراسلتنا مباشرة عبر البريد الرسمي لشركة سبأ:',
    ],
    hasContactActions: true,
  },
];

function getSectionMatchCount(section: PolicySectionData, query: string): number {
  if (!query.trim()) return 0;
  let total = countMatchesInText(section.title, query);
  for (const p of section.paragraphs) {
    total += countMatchesInText(p, query);
  }
  if (section.bullets) {
    for (const b of section.bullets) {
      if (b.label) total += countMatchesInText(b.label, query);
      total += countMatchesInText(b.text, query);
    }
  }
  return total;
}

export function PrivacyPage({ onNavigate }: PrivacyPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleNav = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath,
  ) => {
    event.preventDefault();
    onNavigate(path);
  };

  const { toc, sectionCounts, matchedSections, totalMatches } = useMemo(() => {
    const counts: Record<string, number> = {};
    let matched = 0;
    let total = 0;
    const tocList: TocItem[] = SECTIONS.map((section) => {
      const c = getSectionMatchCount(section, searchQuery);
      counts[section.id] = c;
      if (c > 0) matched += 1;
      total += c;
      return { id: section.id, title: section.title, matchCount: c };
    });
    return {
      toc: tocList,
      sectionCounts: counts,
      matchedSections: matched,
      totalMatches: total,
    };
  }, [searchQuery]);

  const hasQuery = searchQuery.trim().length > 0;
  const visibleSections = hasQuery
    ? SECTIONS.filter((s) => sectionCounts[s.id] > 0)
    : SECTIONS;

  return (
    <LegalDocumentLayout
      kicker="وثيقة قانونية رسمية"
      title={`سياسة الخصوصية — تطبيق ${SITE_CONFIG.appName}`}
      summary={`توضح هذه السياسة بشفافية كيف تجمع ${SITE_CONFIG.companyName} البيانات وتستخدمها وتحميها في تطبيق «${SITE_CONFIG.appName}»، وما هي حقوقك الكاملة في الوصول إلى بياناتك أو تعديلها أو حذفها.`}
      toc={toc}
      articleId="privacy-document-content"
      searchSlot={
        <DocumentSearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          totalSections={SECTIONS.length}
          matchedSections={matchedSections}
          totalMatches={totalMatches}
          placeholder="ابحث داخل سياسة الخصوصية (مثال: الميكروفون، Firebase، الحذف)..."
          containerId="privacy-document-content"
        />
      }
    >
      {visibleSections.length === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 bg-white p-8 text-center dark:border-white/10 dark:bg-[#080E1C]">
          <p className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            لم يتم العثور على بنود مطابقة
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            لا توجد نتائج تطابق «{searchQuery.trim()}» في سياسة الخصوصية.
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
        visibleSections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24 rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]"
          >
            <div className="flex items-baseline gap-3">
              <span className="saba-tabular font-display text-sm font-bold text-[#8A680E] dark:text-[#D4AF37]">
                {section.number}
              </span>
              <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                <HighlightText text={section.title} query={searchQuery} />
              </h2>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300">
              {section.paragraphs.map((p, idx) => (
                <p key={idx}>
                  <HighlightText text={p} query={searchQuery} />
                </p>
              ))}

              {section.bullets && (
                <ul className="list-inside list-disc space-y-2 pr-2">
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx}>
                      {bullet.label && (
                        <>
                          <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                            <HighlightText text={bullet.label} query={searchQuery} />
                          </strong>{' '}
                        </>
                      )}
                      <HighlightText text={bullet.text} query={searchQuery} />
                    </li>
                  ))}
                </ul>
              )}

              {section.hasDeleteLink && (
                <p className="pt-1">
                  <a
                    href="/delete-account"
                    onClick={(e) => handleNav(e, '/delete-account')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8A680E] underline underline-offset-4 dark:text-[#D4AF37]"
                  >
                    <span>الانتقال مباشرة إلى صفحة حذف الحساب والبيانات</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </a>
                </p>
              )}

              {section.hasContactActions && (
                <div className="mt-4 flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={`mailto:${SITE_CONFIG.supportEmail}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67]"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="saba-tabular" dir="ltr">
                      {SITE_CONFIG.supportEmail}
                    </span>
                  </a>
                  <a
                    href="/delete-account"
                    onClick={(e) => handleNav(e, '/delete-account')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:underline dark:text-[#10B981]"
                  >
                    <span>الانتقال لصفحة حذف الحساب</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </section>
        ))
      )}
    </LegalDocumentLayout>
  );
}
