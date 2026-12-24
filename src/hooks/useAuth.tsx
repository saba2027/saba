import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  appleProvider,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { isVerifiedGoogleAdmin, type AuthProviderId } from '../utils/analyticsLogic';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  providerId: AuthProviderId;
  isAdmin: boolean;
  busy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveProviderId(user: User | null): AuthProviderId {
  if (!user) return 'none';
  const ids = user.providerData.map((p) => p.providerId);
  if (ids.includes('google.com')) return 'google.com';
  if (ids.includes('apple.com')) return 'apple.com';
  return 'none';
}

function mapAuthErrorToArabic(error: unknown, provider: 'google' | 'apple'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'تم إلغاء نافذة تسجيل الدخول قبل إتمام العملية.';
  }
  if (code === 'auth/popup-blocked') {
    return 'قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة. يرجى السماح بها ثم إعادة المحاولة.';
  }
  if (code === 'auth/operation-not-allowed') {
    return provider === 'apple'
      ? 'تسجيل الدخول عبر Apple غير مفعّل بعد في لوحة تحكم Firebase (Authentication > Sign-in method > Apple).'
      : 'تسجيل الدخول عبر Google غير مفعّل حالياً في إعدادات Firebase.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'هذا النطاق غير مضاف بعد إلى قائمة النطاقات المصرح بها في إعدادات Firebase Authentication.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'هذا البريد مسجّل مسبقاً باستخدام مزوّد دخول مختلف. يرجى الدخول عبر المزوّد الأصلي.';
  }
  if (code === 'auth/network-request-failed') {
    return 'تعذّر الاتصال بخدمة المصادقة. يرجى التحقق من اتصال الإنترنت ثم المحاولة مجدداً.';
  }
  return 'تعذّر إتمام تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.';
}

async function syncUserProfile(user: User, providerId: AuthProviderId): Promise<void> {
  if (providerId === 'none' || !user.email || !user.emailVerified) {
    return;
  }
  const safeDisplayName = (user.displayName?.trim() || user.email.split('@')[0] || 'مستخدم سبأ').slice(
    0,
    120,
  );
  const safePhotoURL =
    user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL.slice(0, 500) : '';
  const safeEmail = user.email.trim().slice(0, 254);

  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeDisplayName,
        email: safeEmail,
        photoURL: safePhotoURL,
        providerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        photoURL: safePhotoURL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    } catch {
      // Logged with full structured context; avoid breaking UI browsing
    }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const providerId = resolveProviderId(user);
  const isAdmin = isVerifiedGoogleAdmin(user?.email, user?.emailVerified, providerId);

  const handleSignIn = useCallback(async (provider: 'google' | 'apple') => {
    setBusy(true);
    setAuthError(null);
    try {
      const oauthProvider = provider === 'google' ? googleProvider : appleProvider;
      const result = await signInWithPopup(auth, oauthProvider);
      const resolved = provider === 'google' ? 'google.com' : 'apple.com';
      await syncUserProfile(result.user, resolved);
      setAuthModalOpen(false);
    } catch (error) {
      setAuthError(mapAuthErrorToArabic(error, provider));
    } finally {
      setBusy(false);
    }
  }, []);

  const signInWithGoogle = useCallback(() => handleSignIn('google'), [handleSignIn]);
  const signInWithApple = useCallback(() => handleSignIn('apple'), [handleSignIn]);

  const signOutUser = useCallback(async () => {
    setBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const openAuthModal = useCallback(() => {
    setAuthError(null);
    setAuthModalOpen(true);
  }, []);
  const closeAuthModal = useCallback(() => {
    setAuthError(null);
    setAuthModalOpen(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        providerId,
        isAdmin,
        busy,
        authError,
        clearAuthError,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        signInWithApple,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
