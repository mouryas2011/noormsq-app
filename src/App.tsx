import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScreenId } from './types';

// Lazy-loaded screens for ultra-fast, zero-hang execution on low/mid-range Android phones
const SplashOnboarding = lazy(() => import('./screens/SplashOnboarding').then((m) => ({ default: m.SplashOnboarding })));
const AuthScreen = lazy(() => import('./screens/AuthScreen').then((m) => ({ default: m.AuthScreen })));
const HomeDashboard = lazy(() => import('./screens/HomeDashboard').then((m) => ({ default: m.HomeDashboard })));
const ProfileHistory = lazy(() => import('./screens/ProfileHistory').then((m) => ({ default: m.ProfileHistory })));
const NamazTracker = lazy(() => import('./screens/NamazTracker').then((m) => ({ default: m.NamazTracker })));
const BooksLibrary = lazy(() => import('./screens/BooksLibrary').then((m) => ({ default: m.BooksLibrary })));
const MediaCenter = lazy(() => import('./screens/MediaCenter').then((m) => ({ default: m.MediaCenter })));
const PointsWallet = lazy(() => import('./screens/PointsWallet').then((m) => ({ default: m.PointsWallet })));
const OptionalSupport = lazy(() => import('./screens/OptionalSupport').then((m) => ({ default: m.OptionalSupport })));
const AdminPanel = lazy(() => import('./screens/AdminPanel').then((m) => ({ default: m.AdminPanel })));

const LoadingFallback: React.FC = () => (
  <div className="app-shell" style={{ justifyContent: 'center', alignItems: 'center', gap: 12 }}>
    <div className="spinner" style={{ width: 28, height: 28, borderTopColor: '#C89B3C', borderColor: 'rgba(22,61,45,0.2)' }} />
    <span className="muted">Loading Noormsq…</span>
  </div>
);

const AppRouter: React.FC = () => {
  const { state, currentUser, toast } = useApp();
  const [screen, setScreen] = useState<ScreenId>(() => {
    if (!state.onboardingDone) return 'splash';
    if (!state.currentUserId) return 'auth';
    return 'home';
  });
  const [prevScreen, setPrevScreen] = useState<ScreenId>('home');

  useEffect(() => {
    if (screen !== 'splash' && screen !== 'admin' && !currentUser && screen !== 'auth') {
      setScreen('auth');
    }
  }, [currentUser, screen]);

  const navigate = (next: ScreenId) => {
    setPrevScreen(screen);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashOnboarding onContinue={() => navigate(currentUser ? 'home' : 'auth')} />;
      case 'auth':
        return <AuthScreen onSuccess={() => navigate('home')} onOpenAdmin={() => navigate('admin')} />;
      case 'home':
        return <HomeDashboard onNavigate={navigate} />;
      case 'profile':
        return <ProfileHistory onBack={() => navigate('home')} onLoggedOut={() => navigate('auth')} />;
      case 'namaz':
        return <NamazTracker onBack={() => navigate('home')} />;
      case 'books':
        return <BooksLibrary onBack={() => navigate('home')} />;
      case 'media':
        return <MediaCenter onBack={() => navigate('home')} />;
      case 'wallet':
        return <PointsWallet onBack={() => navigate('home')} />;
      case 'support':
        return <OptionalSupport onBack={() => navigate('home')} />;
      case 'admin':
        return <AdminPanel onBack={() => navigate(currentUser ? (prevScreen === 'admin' ? 'home' : prevScreen) : 'auth')} />;
      default:
        return <HomeDashboard onNavigate={navigate} />;
    }
  };

  return (
    <>
      <Suspense fallback={<LoadingFallback />}>{renderScreen()}</Suspense>
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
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
