import { useMemo, useState } from 'react';
import { Mail } from 'lucide-react';
import { SITE_CONFIG, type RoutePath } from '../config/siteConfig';
import {
  LegalDocumentLayout,
  type TocItem,
} from '../components/LegalDocumentLayout';
import { DocumentSearchBar } from '../components/DocumentSearchBar';
import { HighlightText } from '../components/HighlightText';
import { countMatchesInText } from '../utils/searchHighlight';

interface TermsPageProps {
  onNavigate: (path: RoutePath) => void;
}

interface TermsSectionData {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  isCharter?: boolean;
  charterCards?: { title: string; body: string }[];
  hasPrivacyLink?: boolean;
  hasContactEmail?: boolean;
}

const SECTIONS: TermsSectionData[] = [
  {
    id: 'acceptance',
    number: '01',
    title: 'قبول الشروط',
    paragraphs: [
      `بإنشائك لحساب في تطبيق «${SITE_CONFIG.appName}» أو استمرارك في استخدامه، فإنك توافق على الالتزام بهذه الشروط وسياسة الخصوصية المعتمدة لدى ${SITE_CONFIG.companyName}. إذا لم توافق على أي بند من هذه الشروط، فيرجى التوقف عن استخدام الخدمة وحذف حسابك.`,
    ],
    hasPrivacyLink: true,
  },
  {
    id: 'account-responsibility',
    number: '02',
    title: 'الحساب وأمن الدخول',
    bullets: [
      'يلتزم المستخدم بتقديم معلومات صحيحة عند التسجيل وعدم انتحال صفة شخص أو جهة أخرى.',
      'المستخدم مسؤول عن الحفاظ على سرية وسائل الدخول إلى حسابه، وعن أي نشاط يتم من خلاله.',
      'عند الاشتباه في وصول غير مصرح به، يجب إشعار فريق الدعم فوراً عبر البريد الرسمي.',
    ],
  },
  {
    id: 'acceptable-use',
    number: '03',
    title: 'الاستخدام المقبول',
    paragraphs: [
      `يُحظر استخدام تطبيق «${SITE_CONFIG.appName}» في أي من الممارسات التالية:`,
    ],
    bullets: [
      'نشر أو تداول محتوى مخالف للقانون أو مسيء أو محرّض على العنف أو الكراهية أو التمييز.',
      'إرسال الرسائل المزعجة (السبام)، الروابط الضارة، أو محاولات التصيد والاحتيال.',
      'التعدي على خصوصية الآخرين أو نشر بياناتهم الشخصية دون إذن صريح.',
      'محاولة تعطيل الخدمة أو تجاوز أنظمة الحماية والصلاحيات في التطبيق.',
    ],
  },
  {
    id: 'majlis-charter',
    number: '04',
    title: 'ميثاق الغرف الصوتية والصفوف الدراسية',
    isCharter: true,
    paragraphs: [
      `الغرف الصوتية والصفوف الدراسية هي قلب التلاقي والتعلّم في «${SITE_CONFIG.appName}». والحفاظ على وقارها مسؤولية مشتركة بين المضيفين والمعلمين والمشرفين والمشاركين وفق الضوابط التالية:`,
    ],
    charterCards: [
      {
        title: 'الاحترام المتبادل',
        body: 'يلتزم جميع الحاضرين بأدب الحوار وتقدير آراء الآخرين وتجنّب الألفاظ النابية أو المقاطعة المتعمدة أو التنمر.',
      },
      {
        title: 'منع الإساءة والانتحال والسبام',
        body: 'يُمنع منعاً باتاً انتحال الشخصيات أو الترويج المزعج أو التشويش الصوتي والمرئي المتعمد داخل أي غرفة صوتية أو صف دراسي.',
      },
      {
        title: 'صلاحيات المضيف والمشرفين',
        body: 'يحق لمضيف الغرفة أو الصف الدراسي والمشرفين المعيّنين تنظيم الدور، كتم ميكروفون أي مشارك، إنزاله من المنصة، أو إخراجه وطرده عند الإخلال بالآداب أو إرباك الحوار.',
      },
      {
        title: 'نظام الإبلاغ والمراجعة الإدارية',
        body: 'يمكن لأي مستخدم الإبلاغ عن المخالفات داخل الغرفة أو الصف الدراسي أو الملف الشخصي، وتراجع الإدارة البلاغات بعدالة لاتخاذ الإجراء المناسب من تنبيه أو تقييد مؤقت أو إيقاف الحساب.',
      },
    ],
  },
  {
    id: 'intellectual-property',
    number: '05',
    title: 'حقوق الملكية الفكرية',
    paragraphs: [
      `جميع الحقوق المتعلقة باسم «${SITE_CONFIG.companyName}» والعلامة التجارية «${SITE_CONFIG.appName}» والشعارات والتصاميم والبرمجيات الخاصة بالمنصة مملوكة للشركة، ولا يجوز نسخها أو إعادة توزيعها أو استخدامها تجارياً دون موافقة خطية مسبقة.`,
      'يحتفظ المستخدم بملكية أعماله الفنية ومنشوراته الأصلية التي ينشرها في التطبيق، مع منح المنصة ترخيصاً تشغيلياً غير حصري لعرض هذا المحتوى وتوصيله للجمهور داخل التطبيق وفق إعدادات النشر التي يختارها.',
    ],
  },
  {
    id: 'user-content',
    number: '06',
    title: 'مسؤولية المستخدم عن محتواه',
    paragraphs: [
      `يتحمل كل مستخدم المسؤولية الكاملة عمّا ينشره من نصوص أو صور أو لوحات فنية أو مداخلات صوتية ومرئية، بما في ذلك التأكد من عدم انتهاكه لحقوق الملكية الفكرية أو خصوصية الغير. ولا تعبّر مشاركات المستخدمين بالضرورة عن رأي ${SITE_CONFIG.companyName}.`,
    ],
  },
  {
    id: 'enforcement',
    number: '07',
    title: 'الإبلاغ وتعليق الحسابات',
    paragraphs: [
      'تحتفظ إدارة التطبيق بحق إزالة المحتوى المخالف، أو تقييد أو تعليق أو إنهاء الحسابات التي تنتهك هذه الشروط أو ميثاق الغرف الصوتية والصفوف الدراسية بشكل متكرر أو جسيم. كما يمكن للمستخدم المتضرر طلب مراجعة القرار بمراسلة الدعم الرسمي.',
    ],
  },
  {
    id: 'terms-contact',
    number: '08',
    title: 'التعديلات والتواصل',
    paragraphs: [
      'قد تُحدّث هذه الشروط لمواكبة تطور خدمات المنصة. وللإبلاغ عن مخالفة أو الاستفسار عن أي بند، تواصل معنا عبر البريد الرسمي:',
    ],
    hasContactEmail: true,
  },
];

function getTermsMatchCount(section: TermsSectionData, query: string): number {
  if (!query.trim()) return 0;
  let total = countMatchesInText(section.title, query);
  section.paragraphs?.forEach((p) => {
    total += countMatchesInText(p, query);
  });
  section.bullets?.forEach((b) => {
    total += countMatchesInText(b, query);
  });
  section.charterCards?.forEach((card) => {
    total += countMatchesInText(card.title, query);
    total += countMatchesInText(card.body, query);
  });
  return total;
}

export function TermsPage({ onNavigate }: TermsPageProps) {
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
      const c = getTermsMatchCount(section, searchQuery);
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
      kicker="الشروط وميثاق المجتمع"
      title={`شروط الاستخدام وميثاق الغرف والصفوف — ${SITE_CONFIG.appName}`}
      summary={`تنظّم هذه الوثيقة العلاقة العادلة بين المستخدمين و${SITE_CONFIG.companyName} عند استخدام تطبيق «${SITE_CONFIG.appName}»، وتتضمن ميثاقاً واضحاً لآداب وإدارة الغرف الصوتية والصفوف الدراسية.`}
      toc={toc}
      articleId="terms-document-content"
      searchSlot={
        <DocumentSearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          totalSections={SECTIONS.length}
          matchedSections={matchedSections}
          totalMatches={totalMatches}
          placeholder="ابحث في الشروط وميثاق الغرف والصفوف (مثال: الكتم، الإبلاغ، الملكية)..."
          containerId="terms-document-content"
        />
      }
    >
      {visibleSections.length === 0 ? (
        <div className="rounded-2xl border border-slate-900/10 bg-white p-8 text-center dark:border-white/10 dark:bg-[#080E1C]">
          <p className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            لم يتم العثور على بنود مطابقة
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            لا توجد نتائج تطابق «{searchQuery.trim()}» في شروط الاستخدام وميثاق الغرف الصوتية والصفوف الدراسية.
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
        visibleSections.map((section) =>
          section.isCharter ? (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-2xl border border-[#8A680E]/35 bg-[#FDFBF4] p-6 sm:p-8 dark:border-[#D4AF37]/35 dark:bg-[#171E2C]"
            >
              <p className="text-xs font-semibold text-[#8A680E] dark:text-[#D4AF37]">
                {section.number} · قسم خاص
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                <HighlightText text={section.title} query={searchQuery} />
              </h2>
              {section.paragraphs?.map((p, idx) => (
                <p
                  key={idx}
                  className="mt-3 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300"
                >
                  <HighlightText text={p} query={searchQuery} />
                </p>
              ))}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {section.charterCards?.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-white/10 dark:bg-[#0B1120]"
                  >
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      <HighlightText text={card.title} query={searchQuery} />
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                      <HighlightText text={card.body} query={searchQuery} />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : (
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
                {section.paragraphs?.map((p, idx) => (
                  <p key={idx}>
                    <HighlightText text={p} query={searchQuery} />
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-inside list-disc space-y-2 pr-2">
                    {section.bullets.map((b, idx) => (
                      <li key={idx}>
                        <HighlightText text={b} query={searchQuery} />
                      </li>
                    ))}
                  </ul>
                )}
                {section.hasPrivacyLink && (
                  <p className="pt-1">
                    <a
                      href="/privacy"
                      onClick={(e) => handleNav(e, '/privacy')}
                      className="text-sm font-semibold text-[#8A680E] underline underline-offset-4 dark:text-[#D4AF37]"
                    >
                      الاطلاع على سياسة الخصوصية الكاملة
                    </a>
                  </p>
                )}
                {section.hasContactEmail && (
                  <div className="pt-2">
                    <a
                      href={`mailto:${SITE_CONFIG.supportEmail}`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67]"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="saba-tabular" dir="ltr">
                        {SITE_CONFIG.supportEmail}
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </section>
          ),
        )
      )}
    </LegalDocumentLayout>
  );
}
