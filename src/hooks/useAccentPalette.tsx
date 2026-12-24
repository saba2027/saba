import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ACCENT_STORAGE_KEY,
  parseAccentPalette,
  type AccentPaletteId,
} from '../utils/accentTheme';

interface AccentPaletteContextValue {
  palette: AccentPaletteId;
  setPalette: (next: AccentPaletteId) => void;
}

const AccentPaletteContext = createContext<AccentPaletteContextValue>({
  palette: 'gold',
  setPalette: () => {},
});

function readStoredPalette(): AccentPaletteId {
  if (typeof window === 'undefined') return 'gold';
  try {
    return parseAccentPalette(window.localStorage.getItem(ACCENT_STORAGE_KEY));
  } catch {
    return 'gold';
  }
}

export function AccentPaletteProvider({ children }: { children: ReactNode }) {
  const [palette, setPaletteState] = useState<AccentPaletteId>(readStoredPalette);

  useEffect(() => {
    document.documentElement.dataset.accent = palette;
  }, [palette]);

  const setPalette = useCallback((next: AccentPaletteId) => {
    setPaletteState(next);
    document.documentElement.dataset.accent = next;
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, next);
    } catch {
      // تجاهل قيود التخزين في أوضاع التصفح المقيدة
    }
  }, []);

  const value = useMemo(
    () => ({ palette, setPalette }),
    [palette, setPalette],
  );

  return (
    <AccentPaletteContext.Provider value={value}>
      {children}
    </AccentPaletteContext.Provider>
  );
}

export function useAccentPalette(): AccentPaletteContextValue {
  return useContext(AccentPaletteContext);
}
