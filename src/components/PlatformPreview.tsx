import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Hand,
  Heart,
  Lock,
  Palette,
  Radio,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SITE_CONFIG, type RoutePath } from '../config/siteConfig';
import { SabaMark } from './SabaMark';
import { HudCorners } from './HudCorners';
import { useSoundEffects } from '../hooks/useSoundEffects';

type PreviewTabId = 'rooms' | 'boards' | 'reactions' | 'privacy';
type RoomBackdrop = 'obsidian' | 'quantum' | 'lab';

interface PlatformPreviewProps {
  onNavigate: (path: RoutePath) => void;
}

interface BurstEffect {
  id: number;
  icon: string;
  label: string;
}

const TABS: { id: PreviewTabId; code: string; label: string; icon: typeof Radio }[] = [
  { id: 'rooms', code: '01', label: 'المجالس الصوتية', icon: Radio },
  { id: 'boards', code: '02', label: 'اللوحات الفنية', icon: Palette },
  { id: 'reactions', code: '03', label: 'التفاعلات والملصقات', icon: Smile },
  { id: 'privacy', code: '04', label: 'خزنة الأمان', icon: ShieldCheck },
];

const ROOM_BACKDROPS: Record<
  RoomBackdrop,
  { label: string; surface: string; text: string; sub: string }
> = {
  obsidian: {
    label: 'فضائي',
    surface: 'from-[#04070F] via-[#091224] to-[#0D1A2D]',
    text: 'text-[#F8FAFC]',
    sub: 'text-slate-300',
  },
  quantum: {
    label: 'زمردي كمّي',
    surface: 'from-[#031712] via-[#062B22] to-[#071A1D]',
    text: 'text-[#F8FAFC]',
    sub: 'text-emerald-200/85',
  },
  lab: {
    label: 'مختبر عاجي',
    surface: 'from-[#EEF2F7] via-[#FFFFFF] to-[#E7EDF5]',
    text: 'text-[#0F172A]',
    sub: 'text-slate-600',
  },
};

const SPEAKERS = [
  { initials: 'خ', name: 'خالد', role: 'المضيف', speaking: true },
  { initials: 'أ', name: 'أروى', role: 'متحدثة', speaking: true },
  { initials: 'ع', name: 'عبدالله', role: 'مشارك', speaking: false },
  { initials: 'س', name: 'سلمى', role: 'مستمعة', speaking: false },
];

const WAVE_BARS = [
  { h: 20, delay: '0ms', tone: 'secondary' as const },
  { h: 32, delay: '140ms', tone: 'primary' as const },
  { h: 24, delay: '260ms', tone: 'secondary' as const },
  { h: 36, delay: '80ms', tone: 'primary' as const },
  { h: 18, delay: '340ms', tone: 'secondary' as const },
  { h: 30, delay: '200ms', tone: 'primary' as const },
  { h: 22, delay: '40ms', tone: 'secondary' as const },
];

const ART_QUOTES = [
  {
    verse: '«وَرَأسُ المَجدِ أن تَبقى قَريباً ... إِذا طالَ المَدى، صَلبَ المَقامِ»',
    author: 'لوحة شعرية · الخط الملكي المضيء',
    surface: 'from-[#04070F] via-[#0B172B] to-[#05231B]',
    border: 'border-[#F5D061]/45',
    text: 'text-[#F8FAFC]',
    accent: 'text-[#F5D061]',
  },
  {
    verse: '«الحِوارُ الهادئُ يَصنَعُ مَعرِفةً أَعمقَ مِن ضَجيجِ الحُروفِ المُتَعجِّلة.»',
    author: 'بطاقة حكمة · وضع المختبر الفاتح',
    surface: 'from-[#FFFFFF] via-[#F4F7FB] to-[#EAEFF6]',
    border: 'border-[#047857]/35',
    text: 'text-[#0F172A]',
    accent: 'text-[#8A680E]',
  },
];

const QUICK_REACTIONS = [
  { id: 'crown', label: 'أحسنت', icon: '👑' },
  { id: 'clap', label: 'تحية', icon: '👏' },
  { id: 'heart', label: 'إعجاب', icon: '💚' },
  { id: 'star', label: 'مميز', icon: '✨' },
];

export function PlatformPreview({ onNavigate }: PlatformPreviewProps) {
  const [activeTab, setActiveTab] = useState<PreviewTabId>('rooms');
  const [roomBackdrop, setRoomBackdrop] = useState<RoomBackdrop>('obsidian');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({
    crown: 14,
    clap: 9,
    heart: 21,
    star: 6,
  });
  const [lastReaction, setLastReaction] = useState('اضغط على أي تفاعل لإطلاق هالة ضوئية');
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [burstCounter, setBurstCounter] = useState(0);
  const { play } = useSoundEffects();

  const currentBackdrop = ROOM_BACKDROPS[roomBackdrop];
  const currentQuote = ART_QUOTES[quoteIdx];

  const handleReaction = (id: string, label: string, icon: string) => {
    play('reaction');
    const nextId = burstCounter + 1;
    setBurstCounter(nextId);
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setLastReaction(`تم إطلاق تفاعل «${label}»`);
    setBursts((prev) => [...prev.slice(-3), { id: nextId, icon, label }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== nextId));
    }, 850);
  };

  return (
    <section
      aria-labelledby="platform-preview-heading"
      className="py-14 sm:py-20"
    >
      <div className="saba-hud-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <HudCorners tone="mixed" />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Right column: Command Center intro + holographic tab selector */}
          <div className="lg:col-span-6">
            <div
              style={{ color: 'var(--holo-secondary)' }}
              className="inline-flex items-center gap-2 text-xs font-bold"
            >
              <span
                style={{ backgroundColor: 'var(--holo-secondary)' }}
                className="h-2 w-2 rounded-full"
                aria-hidden="true"
              />
              <span>مركز القيادة التفاعلي</span>
            </div>

            <h2
              id="platform-preview-heading"
              className="mt-2 font-display text-2xl font-extrabold leading-snug text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]"
            >
              معاينة حيّة لوحدة تشغيل «{SITE_CONFIG.appName}»
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-8 text-slate-600 sm:text-base dark:text-slate-300">
              بدّل بين الأنظمة الأربعة أدناه لتجربة المجالس الصوتية والصفوف الدراسية، اللوحات الفنية، التفاعلات الضوئية، وخزنة الأمان الفوري.
            </p>

            {/* Holographic tab list */}
            <div
              role="tablist"
              aria-label="تبويبات مركز القيادة"
              className="mt-7 grid grid-cols-2 gap-2.5"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      if (tab.id !== activeTab) play('tab');
                      setActiveTab(tab.id);
                    }}
                    className={`relative flex min-h-14 flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-right transition-all cursor-pointer sm:flex-row sm:items-center sm:justify-start sm:gap-2.5 sm:px-4 ${
                      isActive
                        ? 'saba-cta-holo'
                        : 'border-slate-900/10 bg-white/75 text-slate-700 hover:border-[color:var(--holo-border)] hover:text-[#0F172A] dark:border-white/10 dark:bg-[#04070F]/70 dark:text-slate-200 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-display text-xs font-bold sm:text-sm">
                        {tab.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-xs leading-6 text-slate-500 dark:text-slate-400">
              معاينة تفاعلية خفيفة مبنية بالرسوميات النقية دون تحميل صور إضافية أو اتصال خارجي.
            </p>
          </div>

          {/* Left column: Futuristic phone visor frame */}
          <div className="flex justify-center lg:col-span-6">
            <div className="relative w-full max-w-[340px]">
              {/* Soft dual energy glow */}
              <div
                aria-hidden="true"
                className="saba-visor-halo pointer-events-none absolute -inset-4 rounded-[2.75rem] blur-2xl"
              />

              <div
                role="tabpanel"
                style={{ borderColor: 'var(--holo-border)' }}
                className="relative overflow-hidden rounded-[2.4rem] border bg-[#04070F] p-2.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]"
              >
                <HudCorners tone="emerald" size="sm" inset="sm" />

                {/* Visor status notch */}
                <div className="mx-auto mb-2 flex h-1.5 w-24 items-center justify-center gap-1 rounded-full bg-white/10" aria-hidden="true">
                  <span
                    style={{ backgroundColor: 'var(--holo-secondary)' }}
                    className="h-1 w-8 rounded-full opacity-75"
                  />
                </div>

                {/* Inner Screen */}
                <div className="relative min-h-[412px] overflow-hidden rounded-[1.85rem] border border-white/10 bg-[#EEF2F7] text-[#0F172A] dark:bg-[#080E1C] dark:text-[#F8FAFC]">
                  {/* Screen top bar */}
                  <div className="flex items-center justify-between border-b border-slate-900/10 bg-white/75 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-[#04070F]/80">
                    <div className="flex items-center gap-2">
                      <SabaMark className="h-6 w-6" />
                      <span className="font-display text-xs font-extrabold">
                        {SITE_CONFIG.appName}
                      </span>
                    </div>
                    <span
                      style={{ color: 'var(--holo-secondary)' }}
                      className="text-[11px] font-semibold"
                    >
                      {TABS.find((t) => t.id === activeTab)?.label}
                    </span>
                  </div>

                  {/* Tab 1: Live Audio Rooms with animated emerald/gold soundwaves */}
                  {activeTab === 'rooms' && (
                    <div
                      className={`flex min-h-[360px] flex-col justify-between bg-gradient-to-br p-4 transition-colors duration-300 ${currentBackdrop.surface} ${currentBackdrop.text}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className={`text-[11px] ${currentBackdrop.sub}`}>
                              مجلس صوتي حي · صف ثقافي
                            </p>
                            <h3 className="font-display text-sm font-bold">
                              حوار التراث ومستقبل اللغة
                            </h3>
                          </div>
                          {/* Animated Equalizer Bars */}
                          <div className="flex h-8 items-end gap-0.5" aria-hidden="true">
                            {WAVE_BARS.slice(0, 5).map((bar, idx) => (
                              <span
                                key={idx}
                                style={{
                                  height: `${bar.h * 0.65}px`,
                                  animationDelay: bar.delay,
                                  backgroundColor:
                                    bar.tone === 'primary'
                                      ? 'var(--holo-primary)'
                                      : 'var(--holo-secondary)',
                                }}
                                className="saba-wave-bar w-1 rounded-full"
                              />
                            ))}
                          </div>
                        </div>

                        {/* Floating speakers grid + reaction rail */}
                        <div className="mt-5 flex items-start gap-2.5">
                          <div className="grid flex-1 grid-cols-2 gap-2.5">
                            {SPEAKERS.map((sp) => (
                              <div
                                key={sp.name}
                                className="flex flex-col items-center rounded-xl border border-current/12 bg-black/15 p-3 backdrop-blur-sm"
                              >
                                <div className="relative flex h-11 w-11 items-center justify-center">
                                  {sp.speaking && (
                                    <span
                                      aria-hidden="true"
                                      className="saba-avatar-ring absolute inset-0 rounded-full border border-[#10E5A0]"
                                    />
                                  )}
                                  <div
                                    className={`relative flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-bold ${
                                      sp.speaking
                                        ? 'bg-gradient-to-br from-[#F5D061] to-[#D4AF37] text-[#04070F] ring-2 ring-[#10E5A0]/50'
                                        : 'bg-current/15'
                                    }`}
                                  >
                                    {sp.initials}
                                  </div>
                                </div>
                                <span className="mt-2 text-xs font-semibold">{sp.name}</span>
                                <span className={`text-[10px] ${currentBackdrop.sub}`}>
                                  {sp.role}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-col items-center gap-2 rounded-xl border border-current/12 bg-black/15 p-1.5 backdrop-blur-sm">
                            <button
                              type="button"
                              onClick={() => handleReaction('heart', 'إعجاب', '💚')}
                              aria-label="تفاعل إعجاب"
                              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 cursor-pointer"
                            >
                              <Heart className="h-4 w-4 text-[#10E5A0]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReaction('crown', 'رفع اليد', '👑')}
                              aria-label="رفع اليد"
                              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 cursor-pointer"
                            >
                              <Hand className="h-4 w-4 text-[#F5D061]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReaction('star', 'تقدير', '✨')}
                              aria-label="تفاعل تقدير"
                              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15 cursor-pointer"
                            >
                              <Sparkles className="h-4 w-4 text-[#F5D061]" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* Horizontal live soundwave strip */}
                        <div className="mt-4 flex items-center justify-center gap-1 rounded-lg border border-current/10 bg-black/15 px-3 py-2" aria-hidden="true">
                          {WAVE_BARS.concat(WAVE_BARS.slice(0, 5)).map((bar, idx) => (
                            <span
                              key={idx}
                              style={{
                                height: `${bar.h * 0.55}px`,
                                animationDelay: `${(idx * 90) % 500}ms`,
                                backgroundColor:
                                  bar.tone === 'primary'
                                    ? 'var(--holo-primary)'
                                    : 'var(--holo-secondary)',
                              }}
                              className="saba-wave-bar w-1 rounded-full"
                            />
                          ))}
                        </div>
                      </div>

                      {/* Backdrop switcher */}
                      <div className="mt-4 border-t border-current/12 pt-3">
                        <div className="flex items-center gap-1.5">
                          {(Object.keys(ROOM_BACKDROPS) as RoomBackdrop[]).map((key) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => {
                                if (key !== roomBackdrop) play('tab');
                                setRoomBackdrop(key);
                              }}
                              style={
                                roomBackdrop === key
                                  ? {
                                      backgroundColor: 'var(--holo-primary)',
                                      color: '#04070F',
                                    }
                                  : undefined
                              }
                              className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                roomBackdrop === key
                                  ? ''
                                  : 'bg-black/20 hover:bg-black/30'
                              }`}
                            >
                              {ROOM_BACKDROPS[key].label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Art Boards with glowing frame */}
                  {activeTab === 'boards' && (
                    <div className="flex min-h-[360px] flex-col justify-between p-4">
                      <div
                        className={`relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br p-6 text-center shadow-[0_0_32px_-12px_rgba(245,208,97,0.45)] transition-all duration-300 ${currentQuote.surface} ${currentQuote.border}`}
                      >
                        <HudCorners tone="gold" size="sm" inset="sm" />
                        <SabaMark className="mb-4 h-10 w-10" />
                        <p
                          className={`font-display text-base font-bold leading-8 ${currentQuote.text}`}
                        >
                          {currentQuote.verse}
                        </p>
                        <span className={`mt-4 text-xs font-semibold ${currentQuote.accent}`}>
                          {currentQuote.author}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          إضاءة اللوحة
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (quoteIdx !== 0) play('tab');
                              setQuoteIdx(0);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              quoteIdx === 0
                                ? 'bg-[#0F172A] text-white dark:bg-[#F5D061] dark:text-[#04070F]'
                                : 'border border-slate-900/12 text-slate-600 dark:border-white/15 dark:text-slate-300'
                            }`}
                          >
                            داكن
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (quoteIdx !== 1) play('tab');
                              setQuoteIdx(1);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              quoteIdx === 1
                                ? 'bg-[#0F172A] text-white dark:bg-[#F5D061] dark:text-[#04070F]'
                                : 'border border-slate-900/12 text-slate-600 dark:border-white/15 dark:text-slate-300'
                            }`}
                          >
                            فاتح
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Luminous Reactions & Stickers */}
                  {activeTab === 'reactions' && (
                    <div className="relative flex min-h-[360px] flex-col justify-between overflow-hidden p-4">
                      {/* Reaction halo stage */}
                      <div className="relative flex h-28 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#F5D061]/25 bg-gradient-to-br from-[#04070F] via-[#091426] to-[#05231B] p-4 text-center text-[#F8FAFC]">
                        <HudCorners tone="mixed" size="sm" inset="sm" />
                        {bursts.map((burst) => (
                          <span
                            key={burst.id}
                            aria-hidden="true"
                            className="saba-burst-ring pointer-events-none absolute h-16 w-16 rounded-full border-2 border-[#10E5A0]"
                          />
                        ))}
                        {bursts.map((burst) => (
                          <span
                            key={`icon-${burst.id}`}
                            aria-hidden="true"
                            className="saba-float-badge pointer-events-none absolute text-2xl"
                          >
                            {burst.icon}
                          </span>
                        ))}
                        <p className="font-display text-sm font-bold text-[#F5D061]">
                          ساحة التفاعل الضوئي
                        </p>
                        <p className="mt-1 text-[11px] text-slate-300">
                          اضغط بالأسفل لإطلاق موجة تفاعل لطيفة
                        </p>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        {QUICK_REACTIONS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleReaction(item.id, item.label, item.icon)}
                            className="flex items-center justify-between rounded-xl border border-slate-900/12 bg-white px-3.5 py-3 text-right transition-all hover:-translate-y-0.5 hover:border-[#D4AF37] active:scale-[0.97] dark:border-white/12 dark:bg-[#04070F]/80 dark:hover:border-[#F5D061] cursor-pointer"
                          >
                            <span className="flex items-center gap-2 text-xs font-semibold">
                              <span aria-hidden="true" className="text-base">
                                {item.icon}
                              </span>
                              <span>{item.label}</span>
                            </span>
                            <span className="saba-tabular text-xs font-bold text-[#8A680E] dark:text-[#F5D061]">
                              {counts[item.id]}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div
                        role="status"
                        aria-live="polite"
                        className="mt-4 rounded-lg border border-[#047857]/30 bg-[#EBF9F3] px-3 py-2 text-center text-xs font-semibold text-[#047857] dark:border-[#10E5A0]/35 dark:bg-[#052018] dark:text-[#10E5A0]"
                      >
                        {lastReaction}
                      </div>
                    </div>
                  )}

                  {/* Tab 4: Security Vault HUD */}
                  {activeTab === 'privacy' && (
                    <div className="flex min-h-[360px] flex-col justify-between p-4">
                      <div className="space-y-2.5">
                        {[
                          {
                            icon: Lock,
                            status: 'مشفّر',
                            title: 'الرسائل مشفّرة بالكامل',
                            desc: 'لا نحتفظ بمحتوى رسائلك الخاصة، والاتصال محمي بالتشفير.',
                          },
                          {
                            icon: CheckCircle2,
                            status: 'اختياري',
                            title: 'أذونات الميكروفون والكاميرا',
                            desc: 'لا يُفعَّلان تلقائياً أبداً، بل بطلبك المباشر داخل المجلس أو الصف.',
                          },
                          {
                            icon: ShieldCheck,
                            status: 'مؤمّن',
                            title: 'حماية Firebase المعتمدة',
                            desc: 'صلاحيات وصول مضبوطة لحماية الحسابات والبيانات عبر خدمات Firebase.',
                          },
                          {
                            icon: Trash2,
                            status: 'فوري',
                            title: 'حذف الحساب والبيانات',
                            desc: 'يمكنك حذف حسابك وبياناتك مباشرةً من التطبيق أو عبر طلب رسمي.',
                          },
                        ].map((row) => {
                          const RowIcon = row.icon;
                          return (
                            <div
                              key={row.title}
                              className="flex items-start gap-2.5 rounded-xl border border-slate-900/10 bg-white p-3 dark:border-[#10E5A0]/20 dark:bg-[#04070F]/75"
                            >
                              <RowIcon
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#047857] dark:text-[#10E5A0]"
                                aria-hidden="true"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="font-display text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                    {row.title}
                                  </h3>
                                  <span className="shrink-0 text-[10px] font-bold text-[#047857] dark:text-[#10E5A0]">
                                    {row.status}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                                  {row.desc}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate('/privacy')}
                        className="saba-cta-scan saba-cta-holo mt-4 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold transition-all cursor-pointer"
                      >
                        <span>فتح خزنة الخصوصية الكاملة</span>
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
