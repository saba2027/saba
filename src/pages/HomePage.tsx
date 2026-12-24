import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Lock,
  Mail,
  Mic,
  Palette,
  Radio,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG, SITE_IMAGES, type RoutePath } from '../config/siteConfig';
import { AppLaunchButton } from '../components/AppLaunchButton';
import { SafeImage } from '../components/SafeImage';
import { PlatformPreview } from '../components/PlatformPreview';
import { HudCorners } from '../components/HudCorners';
import { useSoundEffects } from '../hooks/useSoundEffects';

interface HomePageProps {
  onNavigate: (path: RoutePath) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const visorRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const { play } = useSoundEffects();

  const handleNav = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath,
  ) => {
    event.preventDefault();
    play('nav');
    onNavigate(path);
  };

  const handleVisorMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const el = visorRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 7).toFixed(2)),
      ry: Number((px * 7).toFixed(2)),
    });
  };

  const handleVisorLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div className="relative">
      {/* ===== Hero Section with 3D Perspective Horizon Grid ===== */}
      <section
        style={{ borderBottomColor: 'var(--holo-border)' }}
        className="relative overflow-x-clip border-b border-slate-900/10"
      >
        {/* 3D Perspective Grid & Volumetric Glow */}
        <div
          aria-hidden="true"
          className="saba-horizon-stage no-print pointer-events-none absolute inset-0"
        >
          <div className="saba-hero-glow-bg absolute inset-0" />
          <div className="saba-horizon-plane">
            <div className="saba-horizon-lines" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EEF2F7] to-transparent dark:from-[#04070F]" />
        </div>

        <div className="relative mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-22">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="saba-hero-rise lg:col-span-5">
              {/* HUD Tech Kicker Badge */}
              <div
                style={{ borderColor: 'var(--holo-border-sec)' }}
                className="inline-flex items-center gap-2.5 rounded-full border bg-white/75 px-3.5 py-1.5 backdrop-blur-md dark:bg-[#080E1C]/80"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span
                    style={{ backgroundColor: 'var(--holo-secondary)' }}
                    className="saba-pulse-ring absolute inline-flex h-full w-full rounded-full opacity-75"
                  />
                  <span
                    style={{ backgroundColor: 'var(--holo-secondary)' }}
                    className="relative inline-flex h-2.5 w-2.5 rounded-full"
                  />
                </span>
                <span
                  dir="ltr"
                  style={{ color: 'var(--holo-secondary)' }}
                  className="saba-tabular font-display text-[11px] font-bold tracking-[0.14em]"
                >
                  SABA.CORP //
                </span>
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  الجيل القادم
                </span>
              </div>

              <h1 className="saba-metallic-heading mt-5 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-extrabold leading-[1.32]">
                {SITE_CONFIG.appName}، مستقبل التواصل العربي بوقار سبأ
              </h1>

              <p className="mt-5 max-w-lg text-base leading-8 text-slate-700 dark:text-slate-300">
                تطوّر {SITE_CONFIG.companyName} منصة «{SITE_CONFIG.appName}» بهوية مستقبلية هادئة تجمع الغرف الصوتية والصفوف الدراسية، اللوحات الفنية، والمنشورات ضمن بنية سريعة ومشفّرة تحفظ خصوصيتك.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <AppLaunchButton
                  label={`إطلاق منصة ${SITE_CONFIG.appName}`}
                  onNavigate={onNavigate}
                  className="w-full sm:w-auto"
                />
                <a
                  href="/privacy"
                  onClick={(e) => handleNav(e, '/privacy')}
                  className="saba-hud-panel inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#0F172A] transition-all hover:border-[#047857]/60 hover:text-[#047857] sm:w-auto dark:text-[#F8FAFC] dark:hover:border-[#10E5A0]/60 dark:hover:text-[#10E5A0] whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>بروتوكول الخصوصية</span>
                </a>
              </div>
            </div>

            {/* Holographic Visor Frame */}
            <div className="relative lg:col-span-7">
              <div
                aria-hidden="true"
                className="saba-visor-halo pointer-events-none absolute -inset-5 rounded-[2rem] blur-2xl"
              />

              <div
                ref={visorRef}
                onMouseEnter={() => play('hover')}
                onMouseMove={handleVisorMove}
                onMouseLeave={handleVisorLeave}
                style={{
                  transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition:
                    tilt.rx === 0 && tilt.ry === 0
                      ? 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'transform 120ms ease-out',
                }}
                className="relative"
              >
                <figure className="saba-hud-panel relative overflow-hidden rounded-2xl p-2 sm:p-2.5">
                  <HudCorners tone="mixed" />

                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#04070F]">
                    <SafeImage
                      src={SITE_IMAGES.heroPalace}
                      alt="صرح معماري مستوحى من الأعمدة السبئية بأقواس حجرية وتفاصيل ذهبية مع انعكاس مائي هادئ عند الغروب"
                      loading="eager"
                      fetchPriority="high"
                      decoding="sync"
                      fallbackTitle={`${SITE_CONFIG.companyName} — ${SITE_CONFIG.appName}`}
                      className="h-full w-full object-cover"
                    />

                    {/* Subtle glass edge vignette */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070F]/65 via-transparent to-[#04070F]/20"
                    />

                    {/* Quiet holographic glass sheen */}
                    <div aria-hidden="true" className="saba-visor-sheen" />

                    {/* 3 Floating Holographic Corner Badges (desktop/tablet) */}
                    <div
                      style={{ borderColor: 'var(--holo-border)' }}
                      className="pointer-events-none absolute right-3.5 top-3.5 hidden items-center gap-2 rounded-lg border bg-[#04070F]/72 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md sm:flex"
                    >
                      <Radio style={{ color: 'var(--holo-primary)' }} className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>المجالس الحية</span>
                    </div>
                    <div className="pointer-events-none absolute bottom-3.5 right-3.5 hidden items-center gap-2 rounded-lg border border-white/25 bg-[#04070F]/72 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md sm:flex">
                      <Palette style={{ color: 'var(--holo-primary)' }} className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>اللوحات الفنية</span>
                    </div>
                    <div
                      style={{ borderColor: 'var(--holo-border-sec)' }}
                      className="pointer-events-none absolute bottom-3.5 left-3.5 hidden items-center gap-2 rounded-lg border bg-[#04070F]/72 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md sm:flex"
                    >
                      <Lock style={{ color: 'var(--holo-secondary)' }} className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>أمان مشفّر</span>
                    </div>
                  </div>

                  <figcaption className="flex flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                    <span className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      منصة عرض هولوغرافية · إرث سبأ بتقنية الغد
                    </span>
                    <span
                      style={{ color: 'var(--holo-secondary)' }}
                      className="text-xs font-medium sm:hidden"
                    >
                      المجالس الحية · اللوحات الفنية · أمان مشفّر
                    </span>
                    <span
                      dir="ltr"
                      style={{ color: 'var(--holo-primary)' }}
                      className="saba-tabular hidden text-[11px] font-semibold tracking-[0.14em] sm:inline"
                    >
                      VISOR // 2090
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* ===== Interactive Command Center (Live Preview) ===== */}
        <PlatformPreview onNavigate={onNavigate} />

        {/* ===== Core Pillars — Holographic Bento Grid ===== */}
        <section
          aria-labelledby="features-heading"
          className="border-t border-slate-900/10 py-14 sm:py-20 dark:border-white/10"
        >
          <div className="max-w-2xl">
            <p
              style={{ color: 'var(--holo-secondary)' }}
              className="text-xs font-semibold"
            >
              ركائز منصة {SITE_CONFIG.appName}
            </p>
            <h2
              id="features-heading"
              className="mt-2 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]"
            >
              بنية مستقبلية متكاملة لصفاء التجربة وسرعتها
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Featured Card 1 */}
            <article className="saba-hud-panel relative overflow-hidden rounded-2xl lg:col-span-7">
              <HudCorners tone="gold" size="sm" />
              <div className="aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
                <SafeImage
                  src={SITE_IMAGES.majlisHall}
                  alt="مساحة حوار عربية معاصرة هادئة بألوان الكحلي والخشب والرخام الزمردي مع إضاءة ذهبية دافئة"
                  loading="lazy"
                  decoding="async"
                  fallbackTitle="الغرف الصوتية والصفوف الدراسية"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div
                  style={{ color: 'var(--holo-primary)' }}
                  className="flex items-center gap-2 text-xs font-semibold"
                >
                  <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>01 · الغرف الصوتية والصفوف الدراسية</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  مجالس صوتية وصفوف دراسية بإدارة متزنة
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                  حوارات ودروس جماعية هادفة تمنح المضيف والمعلمين والمشرفين أدوات واضحة لضبط الكلمة، الكتم، والإدارة وفق ميثاق مجتمعي يحفظ الاحترام للجميع.
                </p>
              </div>
            </article>

            {/* Featured Card 2 */}
            <article className="saba-hud-panel saba-hud-panel-emerald relative overflow-hidden rounded-2xl lg:col-span-5">
              <HudCorners tone="emerald" size="sm" />
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src={SITE_IMAGES.artGallery}
                  alt="معرض فني هادئ يضم لوحات هندسية بألوان الذهبي والزمردي والكحلي"
                  loading="lazy"
                  decoding="async"
                  fallbackTitle="اللوحات الفنية والمنشورات"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 sm:p-7">
                <div
                  style={{ color: 'var(--holo-secondary)' }}
                  className="flex items-center gap-2 text-xs font-semibold"
                >
                  <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>02 · اللوحات الفنية</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  منشورات ولوحات بإضاءة وذائقة نظيفة
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  مساحة منظمة لمشاركة الأعمال البصرية والكتابات والمنشورات دون ضوضاء بصرية أو ازدحام غير ضروري.
                </p>
              </div>
            </article>

            {/* Card 3: Security Vault */}
            <article className="saba-hud-panel saba-hud-panel-emerald relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 lg:col-span-6">
              <HudCorners tone="emerald" size="sm" />
              <div>
                <div
                  style={{ color: 'var(--holo-secondary)' }}
                  className="flex items-center gap-2 text-xs font-semibold"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>03 · خزنة الخصوصية والأمان</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  بياناتك محمية والرسائل مشفّرة بالكامل
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                  يعتمد التطبيق على Firebase Authentication و Cloud Firestore باتصال مشفر وصلاحيات وصول مضبوطة. الرسائل مشفّرة ولا نحتفظ بمحتواها، مع خيار واضح لحذف حسابك وبياناتك في أي وقت.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-5 text-sm font-semibold">
                <a
                  href="/privacy"
                  onClick={(e) => handleNav(e, '/privacy')}
                  style={{ color: 'var(--holo-primary)' }}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <span>بروتوكول الخصوصية</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/delete-account"
                  onClick={(e) => handleNav(e, '/delete-account')}
                  className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#0F172A] hover:underline dark:text-slate-300 dark:hover:text-white"
                >
                  <span>حذف الحساب والبيانات</span>
                </a>
              </div>
            </article>

            {/* Card 4: PWA Speed */}
            <article className="saba-hud-panel relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 lg:col-span-6">
              <HudCorners tone="gold" size="sm" />
              <div>
                <div
                  style={{ color: 'var(--holo-primary)' }}
                  className="flex items-center gap-2 text-xs font-semibold"
                >
                  <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>04 · سرعة التطبيق (PWA)</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  أداء فوري خفيف دون مكتبات ثقيلة
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                  بُنيت «{SITE_CONFIG.appName}» كتطبيق ويب تقدمي (PWA) يُحمَّل بسرعة على مختلف الأجهزة والشبكات ويعمل دون إنترنت للمحتوى المحفوظ، مع تبديل فوري بين الوضع الفضائي الداكن ووضع المختبر الفاتح.
                </p>
              </div>
              <div className="mt-6">
                <a
                  href="/about"
                  onClick={(e) => handleNav(e, '/about')}
                  style={{ color: 'var(--holo-secondary)' }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                >
                  <span>تعرّف أكثر على {SITE_CONFIG.companyName}</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </section>

        {/* ===== Sleek Official Documents Quick-Access Strip ===== */}
        <section
          aria-labelledby="transparency-heading"
          className="border-t border-slate-900/10 py-14 sm:py-16 dark:border-white/10"
        >
          <div className="saba-hud-panel relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10">
            <HudCorners tone="mixed" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p
                  dir="ltr"
                  style={{ color: 'var(--holo-secondary)' }}
                  className="saba-tabular text-xs font-bold tracking-[0.14em]"
                >
                  TRUST VAULT // ACCESS
                </p>
                <h2
                  id="transparency-heading"
                  className="mt-2 font-display text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  خزنة الوثائق الرسمية والوصول السريع
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                  وصول مباشر إلى جميع السياسات المستقلة، البحث الفوري في البنود، خطوات حذف الحساب، والتواصل الرسمي مع فريق {SITE_CONFIG.companyName}.
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.supportEmail}`}
                  style={{
                    borderColor: 'var(--holo-border)',
                    color: 'var(--holo-primary)',
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border bg-white/70 px-3.5 py-2 text-sm font-semibold transition-opacity hover:opacity-85 dark:bg-[#04070F]/70"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="saba-tabular" dir="ltr">
                    {SITE_CONFIG.supportEmail}
                  </span>
                </a>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    path: '/translate' as RoutePath,
                    code: '01',
                    title: 'خدمات الترجمة الذكية',
                    desc: 'ترجمة فورية للنصوص والمستندات وصياغة احترافية بالذكاء الاصطناعي.',
                  },
                  {
                    path: '/visitors' as RoutePath,
                    code: '02',
                    title: 'عدد الزوار وتوزيع الدول',
                    desc: 'إحصائيات شفافية عامة لإجمالي الزيارات والدول المتصلة.',
                  },
                  {
                    path: '/privacy' as RoutePath,
                    code: '03',
                    title: 'سياسة الخصوصية',
                    desc: 'كيف تُجمع بياناتك وتُحمى وتُدار حقوقك.',
                  },
                  {
                    path: '/terms' as RoutePath,
                    code: '04',
                    title: 'شروط الاستخدام وميثاق الغرف والصفوف',
                    desc: 'ضوابط الاستخدام وآداب الغرف الصوتية والصفوف الدراسية.',
                  },
                  {
                    path: '/delete-account' as RoutePath,
                    code: '05',
                    title: 'حذف الحساب والبيانات',
                    desc: 'خطوات الحذف من داخل التطبيق أو بالبريد الرسمي.',
                  },
                  {
                    path: '/contact' as RoutePath,
                    code: '06',
                    title: 'الدعم الرسمي والمساعدة',
                    desc: 'المراسلة المباشرة والأسئلة الشائعة القابلة للبحث.',
                  },
                ].map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleNav(e, item.path)}
                    className="group rounded-xl border border-slate-900/10 bg-white/75 p-4 transition-all hover:border-[#8A680E]/55 dark:border-white/10 dark:bg-[#04070F]/65 dark:hover:border-[#F5D061]/55"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="saba-tabular text-[11px] font-bold text-[#047857] dark:text-[#10E5A0]">
                          {item.code}
                        </span>
                        <h3 className="mt-0.5 font-display text-sm font-bold text-[#0F172A] group-hover:text-[#8A680E] sm:text-base dark:text-[#F8FAFC] dark:group-hover:text-[#F5D061]">
                          {item.title}
                        </h3>
                      </div>
                      <ArrowLeft
                        className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-[#8A680E] dark:group-hover:text-[#F5D061]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
