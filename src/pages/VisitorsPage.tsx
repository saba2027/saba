import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  Globe2,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { db, handleFirestoreError, isQuotaExceededError, OperationType } from '../firebase';
import { SITE_CONFIG } from '../config/siteConfig';
import { countryCodeToFlag, getCountryDisplayName } from '../utils/analyticsLogic';
import { useVisitorTracking } from '../hooks/useVisitorTracking';
import { HudCorners } from '../components/HudCorners';

interface CountryRow {
  countryCode: string;
  count: number;
  updatedAt?: Date | null;
}

export function VisitorsPage() {
  const { countryCode, countrySource } = useVisitorTracking();
  const [totalVisits, setTotalVisits] = useState<number>(0);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [countries, setCountries] = useState<CountryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const globalRef = doc(db, 'stats', 'global');
      const globalSnap = await getDoc(globalRef);
      if (globalSnap.exists()) {
        const gData = globalSnap.data();
        setTotalVisits(typeof gData.totalVisits === 'number' ? gData.totalVisits : 0);
        setLastUpdated(
          gData.updatedAt && typeof gData.updatedAt.toDate === 'function'
            ? gData.updatedAt.toDate()
            : null,
        );
      } else {
        setTotalVisits(0);
        setLastUpdated(null);
      }

      const countriesQuery = query(
        collection(db, 'countryStats'),
        where('count', '>=', 1),
        orderBy('count', 'desc'),
        limit(50),
      );
      const countrySnap = await getDocs(countriesQuery);
      const rows: CountryRow[] = [];
      countrySnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (typeof data.countryCode === 'string' && typeof data.count === 'number') {
          rows.push({
            countryCode: data.countryCode,
            count: data.count,
            updatedAt:
              data.updatedAt && typeof data.updatedAt.toDate === 'function'
                ? data.updatedAt.toDate()
                : null,
          });
        }
      });
      setCountries(rows);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setErrorMsg('تم بلوغ الحد اليومي المجاني للقراءة مؤقتاً. تتجدد الحصة تلقائياً غداً.');
      } else {
        setErrorMsg('تعذّر تحميل إحصاءات الزوار حالياً. يرجى المحاولة بعد قليل.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'countryStats');
        } catch {
          // logged cleanly
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const totalCountrySum = countries.reduce((acc, row) => acc + row.count, 0) || totalVisits || 1;
  const chartData = countries.slice(0, 8).map((row) => ({
    name: row.countryCode === 'ZZ' ? 'غير محدد' : getCountryDisplayName(row.countryCode),
    flag: countryCodeToFlag(row.countryCode),
    visits: row.count,
  }));

  const formattedUpdated = lastUpdated
    ? new Intl.DateTimeFormat('ar', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(lastUpdated)
    : 'قيد التحديث';

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-slate-900/10 pb-8 md:flex-row md:items-end md:justify-between dark:border-white/10">
        <div className="max-w-2xl">
          <p
            dir="ltr"
            style={{ color: 'var(--holo-secondary)' }}
            className="saba-tabular text-xs font-bold tracking-[0.14em]"
          >
            TRANSPARENCY // LIVE VISITORS
          </p>
          <h1 className="saba-metallic-heading mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            عدد الزوار وتوزيع الدول
          </h1>
          <p className="mt-3 text-sm leading-8 text-slate-600 sm:text-base dark:text-slate-300">
            إحصاءات عامة ومشفّرة تعكس إجمالي زيارات موقع {SITE_CONFIG.companyName} وتوزيعها الجغرافي التقريبي حسب الدولة بكل شفافية، دون عرض أو نشر أي بيانات شخصية.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          className="saba-hud-panel inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors hover:border-[color:var(--holo-primary)] disabled:opacity-60 md:self-auto cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>تحديث الإحصاءات</span>
        </button>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
        >
          {errorMsg}
        </div>
      )}

      {/* KPI Strip */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="saba-hud-panel relative overflow-hidden rounded-2xl p-6">
          <HudCorners tone="gold" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-primary)' }}>
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>إجمالي الزيارات المسجلة</span>
          </div>
          <p className="saba-tabular mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {loading ? '—' : totalVisits.toLocaleString('ar-EG')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            تُحتسب زيارة واحدة لكل جلسة تصفح
          </p>
        </article>

        <article className="saba-hud-panel saba-hud-panel-emerald relative overflow-hidden rounded-2xl p-6">
          <HudCorners tone="emerald" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-secondary)' }}>
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            <span>عدد الدول / المناطق</span>
          </div>
          <p className="saba-tabular mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            {loading ? '—' : countries.length.toLocaleString('ar-EG')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            رموز ISO-3166 القياسية
          </p>
        </article>

        <article className="saba-hud-panel relative overflow-hidden rounded-2xl p-6">
          <HudCorners tone="mixed" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-primary)' }}>
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>دولتك الحالية</span>
          </div>
          <p className="mt-3 flex items-center gap-2 font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            <span aria-hidden="true" className="text-2xl shrink-0">
              {countryCodeToFlag(countryCode)}
            </span>
            <span className="truncate">
              {countryCode === 'ZZ' ? 'غير محدد' : getCountryDisplayName(countryCode)}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {countrySource === 'proxy-header'
              ? 'رصد تلقائي من ترويسة الشبكة'
              : 'اتصال مباشر أو محلي بدون ترويسة بلد'}
          </p>
        </article>

        <article className="saba-hud-panel saba-hud-panel-emerald relative overflow-hidden rounded-2xl p-6">
          <HudCorners tone="emerald" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-secondary)' }}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>آخر تحديث مسجّل</span>
          </div>
          <p className="mt-3 font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {loading ? '—' : formattedUpdated}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            بدون تخزين عناوين IP الخام
          </p>
        </article>
      </section>

      {/* Main Content Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart */}
        <section className="saba-hud-panel relative overflow-hidden rounded-2xl p-6 lg:col-span-7">
          <HudCorners tone="gold" size="sm" />
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            أبرز الدول زيارةً
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            مقارنة بصرية لأعلى 8 دول/مناطق في عدد الزيارات المسجلة.
          </p>

          {loading ? (
            <div className="flex h-72 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--holo-primary)' }} />
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-slate-900/15 text-sm text-slate-500 dark:border-white/15 dark:text-slate-400">
              ستظهر الرسوم البيانية فور تسجيل أول الزيارات.
            </div>
          ) : (
            <div className="mt-6 h-72 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    interval={0}
                    angle={chartData.length > 4 ? -18 : 0}
                    textAnchor={chartData.length > 4 ? 'end' : 'middle'}
                    height={36}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080E1C',
                      borderColor: 'rgba(212,175,55,0.4)',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                      direction: 'rtl',
                    }}
                    formatter={(val) => [`${Number(val).toLocaleString('ar-EG')} زيارة`, 'الزيارات']}
                  />
                  <Bar
                    dataKey="visits"
                    fill="var(--holo-primary)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={88}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Ranked Country List */}
        <section className="saba-hud-panel saba-hud-panel-emerald relative overflow-hidden rounded-2xl p-6 lg:col-span-5">
          <HudCorners tone="emerald" size="sm" />
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            سجل الدول التفصيلي
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            إجمالي الزيارات المجمّعة والنسبة المئوية لكل دولة.
          </p>

          {loading ? (
            <div className="flex h-72 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--holo-secondary)' }} />
            </div>
          ) : countries.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
              لا توجد بيانات دول مسجلة بعد.
            </p>
          ) : (
            <ul className="mt-5 max-h-80 space-y-3 overflow-y-auto pl-1">
              {countries.map((row) => {
                const pct = Math.max(1, Math.round((row.count / totalCountrySum) * 100));
                return (
                  <li
                    key={row.countryCode}
                    className="rounded-xl border border-slate-900/10 bg-white/75 p-3 dark:border-white/10 dark:bg-[#04070F]/70"
                  >
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span aria-hidden="true" className="text-xl shrink-0">
                          {countryCodeToFlag(row.countryCode)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {getCountryDisplayName(row.countryCode)}
                          </p>
                          <p className="saba-tabular text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                            {row.countryCode}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-left">
                        <p className="saba-tabular font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {row.count.toLocaleString('ar-EG')}
                        </p>
                        <p className="saba-tabular text-[11px]" style={{ color: 'var(--holo-secondary)' }}>
                          {pct}%
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                      <div
                        style={{
                          width: `${pct}%`,
                          background:
                            'linear-gradient(to left, var(--holo-primary), var(--holo-secondary))',
                        }}
                        className="h-full rounded-full transition-all duration-300"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Transparency Statement */}
      <section className="saba-hud-panel relative mt-8 rounded-2xl p-6">
        <HudCorners tone="mixed" size="sm" />
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-1 h-5 w-5 shrink-0"
            style={{ color: 'var(--holo-secondary)' }}
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              إفصاح الشفافية والخصوصية
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
              يعتمد هذا العداد العام على تسجيل زيارة واحدة لكل جلسة تصفح، ويحدد الدولة تلقائياً من ترويسة الشبكة القياسية عند توفرها (أو يظهر بوضوح «غير محدد» في الاتصالات المحلية المباشرة). لا يتم نشر أو عرض أي أسماء أو بريد إلكتروني أو عناوين IP خام في هذه الصفحة.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
