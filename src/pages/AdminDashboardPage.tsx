import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  Activity,
  Globe2,
  Loader2,
  Lock,
  Monitor,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { countryCodeToFlag, getCountryDisplayName } from '../utils/analyticsLogic';
import { HudCorners } from '../components/HudCorners';

interface PatternRow {
  id: string;
  sessionId: string;
  countryCode: string;
  deviceType: string;
  themeMode: string;
  accentPalette: string;
  preferredLang: string;
  isAuthenticated: boolean;
  authProvider: string;
  lastPath: string;
  pageViews: number;
  pagesVisited: string[];
  usedTranslation: boolean;
  translationCount: number;
  updatedAt?: Date | null;
}

const CHART_COLORS = ['#F5D061', '#10E5A0', '#38BDF8', '#818CF8', '#FB7185'];

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'جوال',
  tablet: 'لوحي',
  desktop: 'سطح مكتب',
};

const THEME_LABELS: Record<string, string> = {
  dark: 'داكن',
  light: 'فاتح',
  system: 'تلقائي',
};

const PALETTE_LABELS: Record<string, string> = {
  gold: 'ذهبي ملكي',
  emerald: 'زمردي كمّي',
  neoBlue: 'أزرق نيوي',
};

export function AdminDashboardPage() {
  const { isAdmin, authReady } = useAuth();
  const [totalVisits, setTotalVisits] = useState(0);
  const [countriesCount, setCountriesCount] = useState(0);
  const [patterns, setPatterns] = useState<PatternRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [globalSnap, countrySnap, patternSnap] = await Promise.all([
        getDoc(doc(db, 'stats', 'global')),
        getDocs(query(collection(db, 'countryStats'), where('count', '>=', 1), limit(100))),
        getDocs(
          query(collection(db, 'userPatterns'), orderBy('updatedAt', 'desc'), limit(100)),
        ),
      ]);

      if (globalSnap.exists()) {
        const g = globalSnap.data();
        setTotalVisits(typeof g.totalVisits === 'number' ? g.totalVisits : 0);
      }
      setCountriesCount(countrySnap.size);

      const rows: PatternRow[] = [];
      patternSnap.forEach((docSnap) => {
        const d = docSnap.data();
        rows.push({
          id: docSnap.id,
          sessionId: String(d.sessionId ?? docSnap.id),
          countryCode: String(d.countryCode ?? 'ZZ'),
          deviceType: String(d.deviceType ?? 'desktop'),
          themeMode: String(d.themeMode ?? 'system'),
          accentPalette: String(d.accentPalette ?? 'gold'),
          preferredLang: String(d.preferredLang ?? 'ar'),
          isAuthenticated: Boolean(d.isAuthenticated),
          authProvider: String(d.authProvider ?? 'none'),
          lastPath: String(d.lastPath ?? '/'),
          pageViews: typeof d.pageViews === 'number' ? d.pageViews : 1,
          pagesVisited: Array.isArray(d.pagesVisited) ? d.pagesVisited.map(String) : [],
          usedTranslation: Boolean(d.usedTranslation),
          translationCount: typeof d.translationCount === 'number' ? d.translationCount : 0,
          updatedAt:
            d.updatedAt && typeof d.updatedAt.toDate === 'function'
              ? d.updatedAt.toDate()
              : null,
        });
      });
      setPatterns(rows);
    } catch (error) {
      setErrorMsg('تعذّر تحميل بيانات أنماط المستخدمين من قاعدة البيانات.');
      try {
        handleFirestoreError(error, OperationType.LIST, 'userPatterns');
      } catch {
        // Logged cleanly
      }
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleDeletePattern = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'userPatterns', id));
      setPatterns((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `userPatterns/${id}`);
      } catch {
        // Logged cleanly
      }
    }
  };

  // Defense-in-depth: never render admin UI for non-admins
  if (!authReady || !isAdmin) {
    return null;
  }

  const countBy = (fn: (row: PatternRow) => string, labels?: Record<string, string>) => {
    const map = new Map<string, number>();
    for (const row of patterns) {
      const k = fn(row);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([key, value]) => ({
      name: labels?.[key] ?? key,
      value,
    }));
  };

  const deviceData = countBy((r) => r.deviceType, DEVICE_LABELS);
  const paletteData = countBy((r) => r.accentPalette, PALETTE_LABELS);
  const themeData = countBy((r) => r.themeMode, THEME_LABELS);

  const pageMap = new Map<string, number>();
  for (const row of patterns) {
    for (const p of row.pagesVisited) {
      pageMap.set(p, (pageMap.get(p) ?? 0) + 1);
    }
  }
  const routeData = Array.from(pageMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([route, visits]) => ({ name: route, visits }));

  const translationUsers = patterns.filter((r) => r.usedTranslation).length;
  const authUsers = patterns.filter((r) => r.isAuthenticated).length;
  const translationPct = patterns.length ? Math.round((translationUsers / patterns.length) * 100) : 0;
  const authPct = patterns.length ? Math.round((authUsers / patterns.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-slate-900/10 pb-8 md:flex-row md:items-end md:justify-between dark:border-white/10">
        <div>
          <div
            style={{ color: 'var(--holo-secondary)' }}
            className="inline-flex items-center gap-2 text-xs font-bold"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>منطقة إدارية خاصة · مصادقة Google موثّقة</span>
          </div>
          <h1 className="saba-metallic-heading mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            لوحة إدارة المشرف وأنماط المستخدمين
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            تحليل أنماط الاستخدام المجهولة، تفضيلات المظهر والألوان، الأجهزة، واستخدام خدمة الترجمة.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAdminData()}
          disabled={loading}
          className="saba-hud-panel inline-flex min-h-11 items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold hover:border-[color:var(--holo-primary)] md:self-auto cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>تحديث البيانات</span>
        </button>
      </header>

      {errorMsg && (
        <div role="alert" className="mt-6 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* KPI Strip */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="saba-hud-panel relative rounded-2xl p-5">
          <HudCorners tone="gold" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-primary)' }}>
            <Users className="h-4 w-4" />
            <span>إجمالي الزيارات</span>
          </div>
          <p className="saba-tabular mt-2 font-display text-3xl font-extrabold">
            {totalVisits.toLocaleString('ar-EG')}
          </p>
        </article>

        <article className="saba-hud-panel saba-hud-panel-emerald relative rounded-2xl p-5">
          <HudCorners tone="emerald" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-secondary)' }}>
            <Activity className="h-4 w-4" />
            <span>الجلسات المحلّلة</span>
          </div>
          <p className="saba-tabular mt-2 font-display text-3xl font-extrabold">
            {patterns.length.toLocaleString('ar-EG')}
          </p>
        </article>

        <article className="saba-hud-panel relative rounded-2xl p-5">
          <HudCorners tone="gold" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-primary)' }}>
            <Sparkles className="h-4 w-4" />
            <span>استخدام الترجمة</span>
          </div>
          <p className="saba-tabular mt-2 font-display text-3xl font-extrabold">{translationPct}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {translationUsers} من أصل {patterns.length} جلسة
          </p>
        </article>

        <article className="saba-hud-panel saba-hud-panel-emerald relative rounded-2xl p-5">
          <HudCorners tone="emerald" size="sm" />
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--holo-secondary)' }}>
            <Globe2 className="h-4 w-4" />
            <span>الدول · الحسابات المسجلة</span>
          </div>
          <p className="saba-tabular mt-2 font-display text-2xl font-extrabold">
            {countriesCount} دولة · {authPct}%
          </p>
        </article>
      </section>

      {/* Pattern Charts */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="saba-hud-panel relative rounded-2xl p-5">
          <HudCorners tone="gold" size="sm" />
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <Monitor className="h-4 w-4" style={{ color: 'var(--holo-primary)' }} />
            <span>توزيع الأجهزة</span>
          </h2>
          <div className="mt-4 h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={deviceData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={4}>
                  {deviceData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
            {deviceData.map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                <span>
                  {entry.name}: {entry.value}
                </span>
              </span>
            ))}
          </div>
        </section>

        <section className="saba-hud-panel saba-hud-panel-emerald relative rounded-2xl p-5">
          <HudCorners tone="emerald" size="sm" />
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <Palette className="h-4 w-4" style={{ color: 'var(--holo-secondary)' }} />
            <span>لوحات الألوان المفضّلة</span>
          </h2>
          <div className="mt-4 h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paletteData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={4}>
                  {paletteData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
            {paletteData.map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                <span>
                  {entry.name}: {entry.value}
                </span>
              </span>
            ))}
          </div>
        </section>

        <section className="saba-hud-panel relative rounded-2xl p-5">
          <HudCorners tone="mixed" size="sm" />
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <ShieldCheck className="h-4 w-4" style={{ color: 'var(--holo-primary)' }} />
            <span>المظهر والصفحات الأكثر زيارة</span>
          </h2>
          <div className="mt-4 h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={routeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="visits" fill="var(--holo-secondary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            {themeData.map((t) => (
              <span key={t.name}>
                {t.name}: {t.value}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Sessions Table */}
      <section className="saba-hud-panel relative mt-8 overflow-hidden rounded-2xl p-6">
        <HudCorners tone="mixed" size="sm" />
        <h2 className="font-display text-lg font-bold">
          أحدث أنماط الجلسات المجهولة
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          لا تحتوي هذه السجلات على أسماء أو بريد إلكتروني أو عناوين IP خام.
        </p>

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--holo-primary)' }} />
          </div>
        ) : patterns.length === 0 ? (
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            لا توجد أنماط جلسات مسجلة بعد.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-right text-xs">
              <thead>
                <tr className="border-b border-slate-900/10 text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th className="py-2.5 pl-3 font-semibold">الدولة</th>
                  <th className="py-2.5 pl-3 font-semibold">الجهاز</th>
                  <th className="py-2.5 pl-3 font-semibold">المظهر / اللوحة</th>
                  <th className="py-2.5 pl-3 font-semibold">المشاهدات</th>
                  <th className="py-2.5 pl-3 font-semibold">المسارات</th>
                  <th className="py-2.5 pl-3 font-semibold">الترجمة</th>
                  <th className="py-2.5 pl-3 font-semibold">الحساب</th>
                  <th className="py-2.5 font-semibold">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {patterns.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-900/6 dark:border-white/6"
                  >
                    <td className="py-3 pl-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true">{countryCodeToFlag(row.countryCode)}</span>
                        <span>{getCountryDisplayName(row.countryCode)}</span>
                      </span>
                    </td>
                    <td className="py-3 pl-3">{DEVICE_LABELS[row.deviceType] ?? row.deviceType}</td>
                    <td className="py-3 pl-3">
                      {THEME_LABELS[row.themeMode] ?? row.themeMode} ·{' '}
                      {PALETTE_LABELS[row.accentPalette] ?? row.accentPalette}
                    </td>
                    <td className="saba-tabular py-3 pl-3 font-bold">{row.pageViews}</td>
                    <td className="py-3 pl-3 font-mono text-[11px]" dir="ltr">
                      {row.pagesVisited.join(', ')}
                    </td>
                    <td className="py-3 pl-3">
                      {row.usedTranslation ? `نعم (${row.translationCount})` : 'لا'}
                    </td>
                    <td className="py-3 pl-3">
                      {row.isAuthenticated ? row.authProvider : 'زائر'}
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => void handleDeletePattern(row.id)}
                        aria-label="حذف سجل الجلسة"
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
