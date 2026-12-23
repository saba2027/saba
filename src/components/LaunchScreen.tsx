import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { SabaMark } from './SabaMark';

const LAUNCH_STORAGE_KEY = 'saba-launch-seen';

const STATUS_MESSAGES = [
  'تهيئة الهوية الملكية...',
  'تفعيل بروتوكول الأمان...',
  'الاتصال جاهز',
] as const;

export function LaunchScreen() {
  const [shouldRender, setShouldRender] = useState(false);
  const [fading, setFading] = useState(false);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    try {
      const reducedMotion = window.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const alreadySeen = window.sessionStorage.getItem(LAUNCH_STORAGE_KEY);

      if (alreadySeen || reducedMotion) {
        if (!alreadySeen) {
          window.sessionStorage.setItem(LAUNCH_STORAGE_KEY, '1');
        }
        return;
      }

      window.sessionStorage.setItem(LAUNCH_STORAGE_KEY, '1');
      setShouldRender(true);

      const stage1Timer = window.setTimeout(() => setStage(1), 400);
      const stage2Timer = window.setTimeout(() => setStage(2), 820);
      const fadeTimer = window.setTimeout(() => setFading(true), 1080);
      const removeTimer = window.setTimeout(() => setShouldRender(false), 1480);

      return () => {
        window.clearTimeout(stage1Timer);
        window.clearTimeout(stage2Timer);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(removeTimer);
      };
    } catch {
      // في حال تقييد sessionStorage نعرض الصفحة مباشرةً دون تعطيل
    }
  }, []);

  if (!shouldRender) return null;

  return (
    <div
      data-testid="launch-screen"
      aria-hidden="true"
      className={`no-print fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#EEF2F7] px-6 transition-[opacity,transform] duration-400 ease-out dark:bg-[#04070F] ${
        fading ? 'pointer-events-none scale-[1.06] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Subtle lab/obsidian dot matrix */}
      <div className="saba-lab-matrix pointer-events-none absolute inset-0 opacity-60" />

      {/* Volumetric ambient glow */}
      <div className="pointer-events-none absolute h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.18),transparent_62%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(245,208,97,0.22),transparent_62%)]" />
      <div className="pointer-events-none absolute h-[20rem] w-[20rem] translate-x-16 translate-y-12 rounded-full bg-[radial-gradient(circle,rgba(5,150,105,0.16),transparent_62%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(16,229,160,0.2),transparent_62%)]" />

      {/* Thin horizontal scan beam */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="saba-scan-beam h-24 w-full bg-gradient-to-b from-transparent via-[#10E5A0]/12 to-transparent dark:via-[#10E5A0]/16" />
      </div>

      {/* Central orbital emblem */}
      <div className="saba-crown-animate relative flex flex-col items-center text-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          {/* Outer intersecting gold orbital ring */}
          <svg
            viewBox="0 0 180 180"
            className="saba-orbit-cw absolute inset-0 h-full w-full"
          >
            <circle
              cx="90"
              cy="90"
              r="80"
              fill="none"
              stroke="url(#sabaGoldRing)"
              strokeWidth="1.5"
              strokeDasharray="68 24 18 24"
              strokeLinecap="round"
            />
            <circle cx="90" cy="10" r="3.5" fill="#F5D061" />
            <defs>
              <linearGradient id="sabaGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5D061" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#D4AF37" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#F5D061" stopOpacity="0.85" />
              </linearGradient>
            </defs>
          </svg>

          {/* Inner counter-rotating emerald orbital ring */}
          <svg
            viewBox="0 0 180 180"
            className="saba-orbit-ccw absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)]"
          >
            <circle
              cx="90"
              cy="90"
              r="76"
              fill="none"
              stroke="url(#sabaEmeraldRing)"
              strokeWidth="1.4"
              strokeDasharray="44 36 14 36"
              strokeLinecap="round"
            />
            <circle cx="166" cy="90" r="3" fill="#10E5A0" />
            <defs>
              <linearGradient id="sabaEmeraldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10E5A0" stopOpacity="0.9" />
                <stop offset="60%" stopColor="#059669" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#10E5A0" stopOpacity="0.85" />
              </linearGradient>
            </defs>
          </svg>

          {/* Glass core tile */}
          <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-[#8A680E]/30 bg-white/85 shadow-2xl backdrop-blur-xl dark:border-[#F5D061]/35 dark:bg-[#080E1C]/90">
            <SabaMark className="h-16 w-16" />
          </div>
        </div>

        <p className="saba-metallic-heading mt-6 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {SITE_CONFIG.appName}
        </p>
        <p className="mt-1 text-xs font-semibold tracking-[0.18em] text-[#8A680E] dark:text-[#F5D061]" dir="ltr">
          SABA.CORP // 2090
        </p>

        {/* Gold-emerald thin progress beam */}
        <div className="mt-6 h-0.5 w-52 overflow-hidden rounded-full bg-slate-900/12 dark:bg-white/12">
          <div className="saba-progress-animate h-full w-full rounded-full bg-gradient-to-l from-[#F5D061] via-[#D4AF37] to-[#10E5A0]" />
        </div>

        {/* Status telemetry readout */}
        <div className="mt-3.5 flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span
            className={`h-2 w-2 rounded-full transition-colors duration-200 ${
              stage === 2
                ? 'bg-[#047857] dark:bg-[#10E5A0]'
                : 'bg-[#8A680E] dark:bg-[#F5D061]'
            }`}
          />
          <span key={stage} className="min-w-[10.5rem] text-center">
            {STATUS_MESSAGES[stage]}
          </span>
        </div>
      </div>
    </div>
  );
}
