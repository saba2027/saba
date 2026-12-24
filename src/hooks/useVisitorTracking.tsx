import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  appendBoundedUnique,
  detectDeviceType,
  generateSessionId,
  normalizePreferredLang,
  SESSION_ID_KEY,
  VISIT_COUNTED_KEY,
} from '../utils/analyticsLogic';
import type { RoutePath } from '../config/siteConfig';
import type { ThemePreference } from '../utils/siteLogic';
import { useAccentPalette } from './useAccentPalette';
import { useAuth } from './useAuth';

interface VisitorTrackingContextValue {
  countryCode: string;
  countrySource: 'proxy-header' | 'unavailable';
  sessionId: string;
  recordTranslationUsed: () => void;
}

const VisitorTrackingContext = createContext<VisitorTrackingContextValue | null>(null);

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existing && /^[a-zA-Z0-9_\-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSessionId();
    window.sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

async function incrementGlobalAndCountry(countryCode: string): Promise<void> {
  const safeCode = /^[A-Z]{2}$/.test(countryCode) ? countryCode : 'ZZ';

  // 1. Increment global visit counter atomically (+1)
  try {
    const globalRef = doc(db, 'stats', 'global');
    const globalSnap = await getDoc(globalRef);
    if (!globalSnap.exists()) {
      await setDoc(globalRef, {
        totalVisits: 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(globalRef, {
        totalVisits: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, 'stats/global');
    } catch {
      // Non-fatal so browsing continues uninterrupted
    }
  }

  // 2. Increment country counter atomically (+1)
  const countryPath = `countryStats/${safeCode}`;
  try {
    const countryRef = doc(db, 'countryStats', safeCode);
    const countrySnap = await getDoc(countryRef);
    if (!countrySnap.exists()) {
      await setDoc(countryRef, {
        countryCode: safeCode,
        count: 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(countryRef, {
        count: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, countryPath);
    } catch {
      // Non-fatal
    }
  }
}

export function VisitorTrackingProvider({
  currentPath,
  themePreference,
  children,
}: {
  currentPath: RoutePath;
  themePreference: ThemePreference;
  children: ReactNode;
}) {
  const { user, providerId, authReady } = useAuth();
  const { palette } = useAccentPalette();

  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const [countryCode, setCountryCode] = useState<string>('ZZ');
  const [countrySource, setCountrySource] = useState<'proxy-header' | 'unavailable'>('unavailable');
  const [geoReady, setGeoReady] = useState(false);

  const PATTERN_STATE_KEY = 'saba-pattern-state';

  interface CachedPatternState {
    sessionId: string;
    created: boolean;
    lastPath: string;
    pagesVisited: string[];
    pageViews: number;
    translationCount: number;
  }

  const readPatternState = (sid: string): CachedPatternState | null => {
    try {
      const raw = window.sessionStorage.getItem(PATTERN_STATE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<CachedPatternState>;
      if (parsed.sessionId !== sid || typeof parsed.created !== 'boolean') return null;
      return {
        sessionId: sid,
        created: parsed.created,
        lastPath: typeof parsed.lastPath === 'string' ? parsed.lastPath : '/',
        pagesVisited: Array.isArray(parsed.pagesVisited)
          ? parsed.pagesVisited.filter((p): p is string => typeof p === 'string').slice(0, 15)
          : ['/'],
        pageViews: typeof parsed.pageViews === 'number' && parsed.pageViews >= 1 ? parsed.pageViews : 1,
        translationCount:
          typeof parsed.translationCount === 'number' && parsed.translationCount >= 0
            ? parsed.translationCount
            : 0,
      };
    } catch {
      return null;
    }
  };

  const writePatternState = (state: CachedPatternState) => {
    try {
      window.sessionStorage.setItem(PATTERN_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  };

  const patternInitializedRef = useRef<boolean>(false);
  const lastTrackedPathRef = useRef<string>('');
  const pagesVisitedRef = useRef<string[]>([currentPath === '/admin' ? '/' : currentPath]);
  const pageViewsRef = useRef<number>(1);
  const translationCountRef = useRef<number>(0);
  const inFlightRef = useRef<boolean>(false);
  const hydratedStateRef = useRef<boolean>(false);
  const syncTimerRef = useRef<number | null>(null);

  if (!hydratedStateRef.current) {
    hydratedStateRef.current = true;
    const saved = readPatternState(sessionId);
    if (saved) {
      patternInitializedRef.current = saved.created;
      lastTrackedPathRef.current = saved.lastPath;
      pagesVisitedRef.current = saved.pagesVisited;
      pageViewsRef.current = saved.pageViews;
      translationCountRef.current = saved.translationCount;
    }
  }

  // Step 1: Fetch transparent country header from server + count visit once per session
  useEffect(() => {
    let active = true;
    const bootGeoAndCount = async () => {
      let resolvedCode = 'ZZ';
      let resolvedSource: 'proxy-header' | 'unavailable' = 'unavailable';

      try {
        const res = await fetch('/api/geo', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            countryCode?: string;
            source?: 'proxy-header' | 'unavailable';
          };
          if (typeof data.countryCode === 'string' && /^[A-Z]{2}$/.test(data.countryCode)) {
            resolvedCode = data.countryCode;
          }
          if (data.source === 'proxy-header') {
            resolvedSource = 'proxy-header';
          }
        }
      } catch {
        // Offline or preview fallback stays transparently 'ZZ'
      }

      if (!active) return;
      setCountryCode(resolvedCode);
      setCountrySource(resolvedSource);
      setGeoReady(true);

      let alreadyCounted = false;
      try {
        alreadyCounted = window.sessionStorage.getItem(VISIT_COUNTED_KEY) === '1';
      } catch {
        alreadyCounted = false;
      }

      if (!alreadyCounted) {
        try {
          window.sessionStorage.setItem(VISIT_COUNTED_KEY, '1');
        } catch {
          // ignore
        }
        void incrementGlobalAndCountry(resolvedCode);
      }
    };

    void bootGeoAndCount();
    return () => {
      active = false;
    };
  }, []);

  // Safe debounced sync of anonymous behavioral pattern (never includes PII or /admin path)
  const syncPattern = useCallback(
    async (opts?: { incrementPageView?: boolean; incrementTranslation?: boolean }) => {
      if (!geoReady || !authReady || inFlightRef.current) return;
      inFlightRef.current = true;
      const safePath = currentPath === '/admin' ? '/' : currentPath;
      const patternPath = `userPatterns/${sessionId}`;
      const ref = doc(db, 'userPatterns', sessionId);

      const deviceType = detectDeviceType(window.innerWidth);
      const preferredLang = normalizePreferredLang(navigator.language);
      const isAuthenticated = Boolean(user);

      try {
        if (!patternInitializedRef.current) {
          const initialPages = appendBoundedUnique([], safePath, 15);
          await setDoc(ref, {
            sessionId,
            countryCode,
            deviceType,
            themeMode: themePreference,
            accentPalette: palette,
            preferredLang,
            isAuthenticated,
            authProvider: providerId,
            lastPath: safePath,
            pageViews: 1,
            pagesVisited: initialPages,
            usedTranslation: false,
            translationCount: 0,
            startedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          patternInitializedRef.current = true;
          lastTrackedPathRef.current = safePath;
          pagesVisitedRef.current = initialPages;
          pageViewsRef.current = 1;
          translationCountRef.current = 0;
          writePatternState({
            sessionId,
            created: true,
            lastPath: safePath,
            pagesVisited: initialPages,
            pageViews: 1,
            translationCount: 0,
          });
          return;
        }

        const nextPages = appendBoundedUnique(pagesVisitedRef.current, safePath, 15);
        const nextPageViews = opts?.incrementPageView
          ? Math.min(pageViewsRef.current + 1, 500)
          : pageViewsRef.current;
        const nextTranslationCount = opts?.incrementTranslation
          ? Math.min(translationCountRef.current + 1, 500)
          : translationCountRef.current;

        try {
          await updateDoc(ref, {
            countryCode,
            deviceType,
            themeMode: themePreference,
            accentPalette: palette,
            preferredLang,
            isAuthenticated,
            authProvider: providerId,
            lastPath: safePath,
            pageViews: nextPageViews,
            pagesVisited: nextPages,
            usedTranslation: nextTranslationCount > 0,
            translationCount: nextTranslationCount,
            updatedAt: serverTimestamp(),
          });
          pagesVisitedRef.current = nextPages;
          pageViewsRef.current = nextPageViews;
          translationCountRef.current = nextTranslationCount;
          lastTrackedPathRef.current = safePath;
          writePatternState({
            sessionId,
            created: true,
            lastPath: safePath,
            pagesVisited: nextPages,
            pageViews: nextPageViews,
            translationCount: nextTranslationCount,
          });
        } catch (updateErr) {
          const code =
            updateErr && typeof updateErr === 'object' && 'code' in updateErr
              ? String((updateErr as { code: unknown }).code)
              : '';
          if (code === 'not-found') {
            const resetPages = appendBoundedUnique([], safePath, 15);
            await setDoc(ref, {
              sessionId,
              countryCode,
              deviceType,
              themeMode: themePreference,
              accentPalette: palette,
              preferredLang,
              isAuthenticated,
              authProvider: providerId,
              lastPath: safePath,
              pageViews: 1,
              pagesVisited: resetPages,
              usedTranslation: nextTranslationCount > 0,
              translationCount: Math.min(nextTranslationCount, 1),
              startedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            pagesVisitedRef.current = resetPages;
            pageViewsRef.current = 1;
            translationCountRef.current = Math.min(nextTranslationCount, 1);
            lastTrackedPathRef.current = safePath;
            writePatternState({
              sessionId,
              created: true,
              lastPath: safePath,
              pagesVisited: resetPages,
              pageViews: 1,
              translationCount: Math.min(nextTranslationCount, 1),
            });
          } else {
            throw updateErr;
          }
        }
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.WRITE, patternPath);
        } catch {
          // Swallow safely so UX never breaks on transient errors or quota limits
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [geoReady, authReady, currentPath, sessionId, countryCode, themePreference, palette, user, providerId],
  );

  // Debounced update on route, theme, palette, or auth changes (>= 1200ms)
  useEffect(() => {
    if (!geoReady || !authReady) return;
    const safePath = currentPath === '/admin' ? '/' : currentPath;
    const pathChanged =
      patternInitializedRef.current && lastTrackedPathRef.current !== safePath;

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      void syncPattern({ incrementPageView: pathChanged });
    }, 1200);

    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [geoReady, authReady, currentPath, themePreference, palette, user?.uid, providerId, syncPattern]);

  const recordTranslationUsed = useCallback(() => {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    void syncPattern({ incrementTranslation: true });
  }, [syncPattern]);

  return (
    <VisitorTrackingContext.Provider
      value={{
        countryCode,
        countrySource,
        sessionId,
        recordTranslationUsed,
      }}
    >
      {children}
    </VisitorTrackingContext.Provider>
  );
}

export function useVisitorTracking(): VisitorTrackingContextValue {
  const ctx = useContext(VisitorTrackingContext);
  if (!ctx) {
    throw new Error('useVisitorTracking must be used inside VisitorTrackingProvider');
  }
  return ctx;
}
