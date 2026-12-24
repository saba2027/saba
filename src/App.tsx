import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LaunchScreen } from './components/LaunchScreen';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SoundEffectsProvider } from './hooks/useSoundEffects';
import { AccentPaletteProvider } from './hooks/useAccentPalette';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { VisitorTrackingProvider } from './hooks/useVisitorTracking';
import { useTheme } from './hooks/useTheme';
import { useRouter } from './hooks/useRouter';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { TranslatePage } from './pages/TranslatePage';
import { VisitorsPage } from './pages/VisitorsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { DeleteAccountPage } from './pages/DeleteAccountPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function AppShell() {
  const { preference, setPreference } = useTheme();
  const { currentPath, navigate } = useRouter();
  const { isAdmin, authReady } = useAuth();

  const renderPage = () => {
    switch (currentPath) {
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/translate':
        return <TranslatePage />;
      case '/visitors':
        return <VisitorsPage />;
      case '/privacy':
        return <PrivacyPage onNavigate={navigate} />;
      case '/terms':
        return <TermsPage onNavigate={navigate} />;
      case '/delete-account':
        return <DeleteAccountPage />;
      case '/contact':
        return <ContactPage />;
      case '/admin':
        // Strictly render only for verified Google admin; everyone else silently sees HomePage
        return authReady && isAdmin ? (
          <AdminDashboardPage />
        ) : (
          <HomePage onNavigate={navigate} />
        );
      case '/':
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <VisitorTrackingProvider currentPath={currentPath} themePreference={preference}>
      <div className="relative flex min-h-screen flex-col bg-[#EEF2F7] text-[#0F172A] dark:bg-[#04070F] dark:text-[#F8FAFC]">
        {/* Fixed Neo-Sabaean ambient backdrop driven by active holographic palette */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="saba-lab-matrix absolute inset-0 opacity-65 dark:opacity-55" />
          <div className="saba-ambient-glow-1 absolute -top-48 right-1/4 h-[36rem] w-[44rem] rounded-full blur-3xl transition-colors duration-300" />
          <div className="saba-ambient-glow-2 absolute top-1/3 -left-32 h-[32rem] w-[38rem] rounded-full blur-3xl transition-colors duration-300" />
        </div>

        <LaunchScreen />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header
            currentPath={currentPath}
            onNavigate={navigate}
            themePreference={preference}
            onThemeChange={setPreference}
          />
          <main className="flex-1">{renderPage()}</main>
          <Footer
            onNavigate={navigate}
            themePreference={preference}
            onThemeChange={setPreference}
          />
        </div>
        <AuthModal />
        <BackToTop />
        <OfflineIndicator />
      </div>
    </VisitorTrackingProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SoundEffectsProvider>
        <AccentPaletteProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </AccentPaletteProvider>
      </SoundEffectsProvider>
    </ErrorBoundary>
  );
}
