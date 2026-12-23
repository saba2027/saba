import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG, SITE_IMAGES, type RoutePath } from '../config/siteConfig';
import { SafeImage } from '../components/SafeImage';
import { HudCorners } from '../components/HudCorners';

interface AboutPageProps {
  onNavigate: (path: RoutePath) => void;
}

const VALUES = [
  {
    number: '01',
    title: 'احترام الخصوصية',
    description:
      'نجمع الحد الأدنى اللازم لتشغيل الحساب والميزات، ونرفض بيع بيانات المستخدمين أو استغلالها خارج نطاق الخدمة.',
  },
  {
    number: '02',
    title: 'جودة المحتوى',
    description:
      'نؤمن بأن المنصة الراقية تُقاس بقيمة الحوار والجمال المعروض فيها، لا بضجيج الإشعارات أو كثافة التشتيت.',
  },
  {
    number: '03',
    title: 'أمان المجتمع',
    description:
      'نضع ضوابط واضحة للاستخدام وميثاقاً ملزماً للغرف الصوتية والصفوف الدراسية يحمي المستخدمين ويمنع الإساءة والانتحال.',
  },
  {
    number: '04',
    title: 'البساطة في الاستخدام',
    description:
      'نصمّم كل واجهة ومسار بأقل خطوات ممكنة وبسرعة استجابة عالية على الهاتف والحاسوب دون تعقيد تقني.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const handleNav = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath,
  ) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Intro split */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[#8A680E] dark:text-[#F5D061]">
            عن {SITE_CONFIG.companyName}
          </p>
          <h1 className="saba-metallic-heading mt-3 font-display text-3xl font-extrabold leading-[1.3] sm:text-4xl">
            نجمع الأصالة والوقار العربي مع تقنية تواصل مستقبلية
          </h1>
          <p className="mt-5 text-base leading-8 text-slate-700 dark:text-slate-300">
            تأسست {SITE_CONFIG.companyName} لبناء منتجات رقمية عربية ذات هوية متزنة وموثوقة. وتُعد منصة «{SITE_CONFIG.appName}» تطبيقنا الرئيسي، حيث يلتقي الإلهام المستمد من عراقة سبأ بأحدث معايير الأداء والخصوصية والأمان السحابي.
          </p>
          <p className="mt-4 text-base leading-8 text-slate-700 dark:text-slate-300">
            لا نسعى لمنافسة الصخب؛ بل نهدف إلى توفير مساحة رقمية رحبة ومنظمة تتيح للناس التلاقي عبر الغرف الصوتية والصفوف الدراسية، ومشاركة اللوحات الفنية والمنشورات في بيئة تحترم وقتهم وخصوصيتهم.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="saba-hud-panel relative overflow-hidden rounded-2xl p-2">
            <HudCorners tone="mixed" />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#04070F]">
              <SafeImage
                src={SITE_IMAGES.heritageStone}
                alt="نقش هندسي حجري مستوحى من التراث السبئي مدمج بحجر البازلت الداكن وخطوط النحاس الذهبي"
                loading="eager"
                fallbackTitle="الأصالة والتقنية"
                className="h-full w-full object-cover"
              />
              <div aria-hidden="true" className="saba-visor-sheen" />
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="mt-16 grid grid-cols-1 gap-6 border-t border-slate-900/10 pt-14 md:grid-cols-2 dark:border-white/10">
        <div className="rounded-2xl border border-slate-900/10 bg-white p-7 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]">
          <p className="text-xs font-semibold text-[#8A680E] dark:text-[#D4AF37]">
            رؤيتنا
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            واجهة عربية يُحتذى بها في الرقي والثقة
          </h2>
          <p className="mt-4 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300">
            أن نكون الخيار الأول لمن يبحث عن مساحة تواصل عربية تجمع الوقار والجمال البصري المستوحى من هويتنا الثقافية، مع بنية تقنية سريعة وآمنة تصون بيانات المستخدمين وتحفظ جودة التفاعل.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-900/10 bg-white p-7 sm:p-8 dark:border-white/10 dark:bg-[#080E1C]">
          <p className="text-xs font-semibold text-[#047857] dark:text-[#10B981]">
            رسالتنا
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            تقنية هادئة تخدم الإنسان والمحتوى الهادف
          </h2>
          <p className="mt-4 text-sm leading-8 text-slate-700 sm:text-base dark:text-slate-300">
            تطوير وصيانة تطبيق «{SITE_CONFIG.appName}» بأدوات بسيطة وسلسة للغرف الصوتية والصفوف الدراسية واللوحات الفنية والمنشورات، مدعومة بسياسات شفافية واضحة وحوكمة عادلة تحمي المجتمع من الإساءة.
          </p>
        </div>
      </section>

      {/* Core Values */}
      <section aria-labelledby="values-heading" className="mt-16 border-t border-slate-900/10 pt-14 dark:border-white/10">
        <h2
          id="values-heading"
          className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]"
        >
          قيمنا الأساسية
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {VALUES.map((item) => (
            <div
              key={item.number}
              className="rounded-2xl border border-slate-900/10 bg-white p-6 sm:p-7 dark:border-white/10 dark:bg-[#080E1C]"
            >
              <span className="saba-tabular font-display text-sm font-bold text-[#8A680E] dark:text-[#D4AF37]">
                {item.number}
              </span>
              <h3 className="mt-2 font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Next step CTA */}
      <section className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-900/10 bg-white p-7 sm:flex-row sm:items-center sm:p-9 dark:border-white/10 dark:bg-[#080E1C]">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            هل لديك سؤال حول {SITE_CONFIG.companyName} أو تطبيق {SITE_CONFIG.appName}؟
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            يمكنك الاطّلاع على سياسة الخصوصية أو مراسلة فريق الدعم مباشرة عبر البريد الرسمي.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/contact"
            onClick={(e) => handleNav(e, '/contact')}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E293B] dark:bg-[#D4AF37] dark:text-[#0B1120] dark:hover:bg-[#E7CA67] whitespace-nowrap"
          >
            <span>تواصل معنا</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="/terms"
            onClick={(e) => handleNav(e, '/terms')}
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-900/15 px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#8A680E] hover:text-[#8A680E] dark:border-white/15 dark:text-[#F8FAFC] dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37] whitespace-nowrap"
          >
            ميثاق الغرف والصفوف
          </a>
        </div>
      </section>
    </div>
  );
}
