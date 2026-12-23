export type UiSoundKind = 'hover' | 'nav' | 'tab' | 'reaction' | 'launch' | 'toggleOn';

export const SOUND_STORAGE_KEY = 'saba-sound-enabled';

/**
 * التحقق الآمن من قيمة تفضيل المؤثرات الصوتية المحفوظة في localStorage.
 */
export function parseSoundPreference(raw: string | null | undefined): boolean {
  return raw === 'true' || raw === '1';
}

/**
 * تسلسل الترددات والنغمات لكل مؤثر صوتي هولوغرافي (دالة نقية قابلة للاختبار).
 */
export interface ToneStep {
  frequency: number;
  endFrequency?: number;
  type: OscillatorType;
  startOffset: number;
  duration: number;
  gain: number;
}

export function getSoundRecipe(kind: UiSoundKind): ToneStep[] {
  switch (kind) {
    case 'hover':
      return [
        {
          frequency: 1180,
          endFrequency: 1360,
          type: 'sine',
          startOffset: 0,
          duration: 0.045,
          gain: 0.014,
        },
      ];
    case 'nav':
      return [
        {
          frequency: 520,
          endFrequency: 780,
          type: 'sine',
          startOffset: 0,
          duration: 0.09,
          gain: 0.028,
        },
      ];
    case 'tab':
      return [
        {
          frequency: 660,
          endFrequency: 920,
          type: 'triangle',
          startOffset: 0,
          duration: 0.075,
          gain: 0.024,
        },
        {
          frequency: 1320,
          type: 'sine',
          startOffset: 0.02,
          duration: 0.06,
          gain: 0.012,
        },
      ];
    case 'reaction':
      return [
        {
          frequency: 587.33,
          type: 'sine',
          startOffset: 0,
          duration: 0.14,
          gain: 0.032,
        },
        {
          frequency: 880,
          endFrequency: 987.77,
          type: 'sine',
          startOffset: 0.045,
          duration: 0.17,
          gain: 0.026,
        },
      ];
    case 'launch':
      return [
        {
          frequency: 329.63,
          endFrequency: 659.25,
          type: 'triangle',
          startOffset: 0,
          duration: 0.24,
          gain: 0.028,
        },
        {
          frequency: 659.25,
          endFrequency: 987.77,
          type: 'sine',
          startOffset: 0.06,
          duration: 0.22,
          gain: 0.022,
        },
      ];
    case 'toggleOn':
      return [
        {
          frequency: 659.25,
          type: 'sine',
          startOffset: 0,
          duration: 0.11,
          gain: 0.03,
        },
        {
          frequency: 987.77,
          type: 'sine',
          startOffset: 0.055,
          duration: 0.16,
          gain: 0.028,
        },
      ];
  }
}

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // تجاهل قيود التشغيل التلقائي إن لم يسبقها تفاعل مستخدم
    });
  }
  return sharedCtx;
}

/**
 * تشغيل مؤثر صوتي لطيف ومنخفض المستوى عبر Web Audio API دون أي ملفات خارجية.
 */
export function playUiSound(kind: UiSoundKind): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const recipe = getSoundRecipe(kind);

    for (const step of recipe) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now + step.startOffset);

      osc.type = step.type;
      osc.frequency.setValueAtTime(step.frequency, now + step.startOffset);
      if (step.endFrequency) {
        osc.frequency.exponentialRampToValueAtTime(
          step.endFrequency,
          now + step.startOffset + step.duration,
        );
      }

      const start = now + step.startOffset;
      const attack = Math.min(0.012, step.duration * 0.25);
      const end = start + step.duration;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(step.gain, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(end + 0.01);
    }
  } catch {
    // في حال عدم دعم الصوت نُكمل الواجهة بصمت تام
  }
}
