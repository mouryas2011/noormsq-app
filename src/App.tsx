import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScreenId } from './types';

const SplashOnboarding = lazy(() => import('./screens/SplashOnboarding').then((m) => ({ default: m.SplashOnboarding })));
const AuthScreen = lazy(() => import('./screens/AuthScreen').then((m) => ({ default: m.AuthScreen })));
const HomeDashboard = lazy(() => import('./screens/HomeDashboard').then((m) => ({ default: m.HomeDashboard })));
const ProfileHistory = lazy(() => import('./screens/ProfileHistory').then((m) => ({ default: m.ProfileHistory })));
const NamazTracker = lazy(() => import('./screens/NamazTracker').then((m) => ({ default: m.NamazTracker })));
const BooksLibrary = lazy(() => import('./screens/BooksLibrary').then((m) => ({ default: m.BooksLibrary })));
const MediaCenter = lazy(() => import('./screens/MediaCenter').then((m) => ({ default: m.MediaCenter })));
const QuizCenter = lazy(() => import('./screens/QuizCenter').then((m) => ({ default: m.QuizCenter })));
const UsefulLinks = lazy(() => import('./screens/UsefulLinks').then((m) => ({ default: m.UsefulLinks })));
const SponsoredAds = lazy(() => import('./screens/SponsoredAds').then((m) => ({ default: m.SponsoredAds })));
const ProgressTracker = lazy(() => import('./screens/ProgressTracker').then((m) => ({ default: m.ProgressTracker })));
const OptionalSupport = lazy(() => import('./screens/OptionalSupport').then((m) => ({ default: m.OptionalSupport })));
const AdminPanel = lazy(() => import('./screens/AdminPanel').then((m) => ({ default: m.AdminPanel })));

const LoadingFallback: React.FC = () => (
  <div className="app-shell" style={{ justifyContent: 'center', alignItems: 'center', gap: 12 }}>
    <div className="spinner" style={{ width: 28, height: 28, borderTopColor: '#C89B3C', borderColor: 'rgba(22,61,45,0.2)' }} />
    <span className="muted">Loading Noormsq…</span>
  </div>
);

const AppRouter: React.FC = () => {
  const { state, currentUser, toast, showToast } = useApp();
  const initialScreen: ScreenId = !state.onboardingDone ? 'splash' : !state.currentUserId ? 'auth' : 'home';
  const [history, setHistory] = useState<ScreenId[]>([initialScreen]);
  const screen = history[history.length - 1] || 'home';
  const lastBackPressRef = useRef<number>(0);

  // D-18 FIX: Ensure Android status bar never overlaps sticky header!
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#163D2D' }).catch(() => {});
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  }, []);

  const navigate = useCallback((next: ScreenId, replace = false) => {
    setHistory((prev) => {
      if (replace) return [next];
      if (prev[prev.length - 1] === next) return prev;
      return [...prev.slice(-12), next];
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // D-18 FIX: Safe Android back button handling
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listenerPromise = CapApp.addListener('backButton', () => {
      const closeBtn = document.querySelector<HTMLButtonElement>('.modal-backdrop button[aria-label="Close"], .modal-backdrop .btn-outline');
      if (closeBtn) {
        closeBtn.click();
        return;
      }
      if (history.length > 1) {
        goBack();
        return;
      }
      if (screen !== 'home' && currentUser) {
        navigate('home', true);
        return;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        CapApp.exitApp();
      } else {
        lastBackPressRef.current = now;
        showToast('Press back again to exit Noormsq');
      }
    });
    return () => {
      listenerPromise.then((handle) => handle.remove()).catch(() => {});
    };
  }, [history.length, screen, currentUser, goBack, navigate, showToast]);

  useEffect(() => {
    if (screen !== 'splash' && screen !== 'admin' && !currentUser && screen !== 'auth') {
      navigate('auth', true);
    }
  }, [currentUser, screen, navigate]);

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashOnboarding onContinue={() => navigate(currentUser ? 'home' : 'auth', true)} />;
      case 'auth':
        return <AuthScreen onSuccess={() => navigate('home', true)} onOpenAdmin={() => navigate('admin')} />;
      case 'home':
        return <HomeDashboard onNavigate={(s) => navigate(s)} />;
      case 'profile':
        return <ProfileHistory onBack={goBack} onLoggedOut={() => navigate('auth', true)} />;
      case 'namaz':
        return <NamazTracker onBack={goBack} />;
      case 'books':
        return <BooksLibrary onBack={goBack} />;
      case 'media':
        return <MediaCenter onBack={goBack} />;
      case 'quiz':
        return <QuizCenter onBack={goBack} />;
      case 'links':
        return <UsefulLinks onBack={goBack} />;
      case 'ads':
        return <SponsoredAds onBack={goBack} />;
      case 'progress':
        return <ProgressTracker onBack={goBack} />;
      case 'support':
        return <OptionalSupport onBack={goBack} />;
      case 'admin':
        return <AdminPanel onBack={goBack} />;
      default:
        return <HomeDashboard onNavigate={(s) => navigate(s)} />;
    }
  };

  return (
    <>
      <Suspense fallback={<LoadingFallback />}>{renderScreen()}</Suspense>
      {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}
    </>
  );
};

export const App: React.FC = () => (
  <ErrorBoundary>
    <AppProvider>
      <AppRouter />
    </AppProvider>
  </ErrorBoundary>
);

export default App;
