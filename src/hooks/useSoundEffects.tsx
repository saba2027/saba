import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  parseSoundPreference,
  playUiSound,
  SOUND_STORAGE_KEY,
  type UiSoundKind,
} from '../utils/uiSounds';

interface SoundEffectsContextValue {
  enabled: boolean;
  toggle: () => void;
  play: (kind: UiSoundKind) => void;
}

const SoundEffectsContext = createContext<SoundEffectsContextValue>({
  enabled: false,
  toggle: () => {},
  play: () => {},
});

function readStoredSound(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return parseSoundPreference(window.localStorage.getItem(SOUND_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function SoundEffectsProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(readStoredSound);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, next ? 'true' : 'false');
      } catch {
        // تجاهل قيود التخزين في أوضاع التصفح المقيدة
      }
      if (next) {
        playUiSound('toggleOn');
      }
      return next;
    });
  }, []);

  const play = useCallback(
    (kind: UiSoundKind) => {
      if (!enabled) return;
      playUiSound(kind);
    },
    [enabled],
  );

  const value = useMemo(
    () => ({ enabled, toggle, play }),
    [enabled, toggle, play],
  );

  return (
    <SoundEffectsContext.Provider value={value}>
      {children}
    </SoundEffectsContext.Provider>
  );
}

export function useSoundEffects(): SoundEffectsContextValue {
  return useContext(SoundEffectsContext);
}
