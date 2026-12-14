import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { MCUProvider, useMCU } from './context/MCUContext';
import { Topbar } from './components/Topbar';
import { MobileTabBar } from './components/MobileTabBar';
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';

// Lazy loading para vistas de biblioteca, próximos estrenos y vistas secundarias (optimiza el bundle inicial)
const LibraryView = lazy(() =>
  import('./views/LibraryView').then((m) => ({ default: m.LibraryView }))
);
const UpcomingView = lazy(() =>
  import('./views/UpcomingView').then((m) => ({ default: m.UpcomingView }))
);
const ResetPasswordView = lazy(() =>
  import('./views/ResetPasswordView').then((m) => ({ default: m.ResetPasswordView }))
);
const ProfileView = lazy(() =>
  import('./views/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const DoomsdayRoadmapView = lazy(() =>
  import('./views/DoomsdayRoadmapView').then((m) => ({ default: m.DoomsdayRoadmapView }))
);
const RoadmapView = lazy(() =>
  import('./views/RoadmapView').then((m) => ({ default: m.RoadmapView }))
);
const PrivacyPolicyView = lazy(() =>
  import('./views/PrivacyPolicyView').then((m) => ({ default: m.PrivacyPolicyView }))
);
const TermsOfServiceView = lazy(() =>
  import('./views/TermsOfServiceView').then((m) => ({ default: m.TermsOfServiceView }))
);
import { DetailModal } from './components/DetailModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { AvatarUpdateNotice } from './components/AvatarUpdateNotice';
import { Footer } from './components/Footer';
import { getSupabaseClient } from './lib/supabase';

const TrackerMainApp: React.FC = () => {
  const { currentView, setCurrentView, activeDetailItem, closeDetailModal, user, authLoading } = useMCU();

  const [isGuestMode, setIsGuestMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mcu_guest_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [resetPasswordState, setResetPasswordState] = useState<'request' | 'update' | null>(null);

  const handleEnterGuest = () => {
    try {
      localStorage.setItem('mcu_guest_mode', 'true');
    } catch {
      // Ignorar error
    }
    setIsGuestMode(true);
    // Entrar como invitado siempre arranca en el Inicio, no en la última sección guardada
    setCurrentView('dashboard');
  };

  const handleExitGuest = () => {
    try {
      localStorage.removeItem('mcu_guest_mode');
    } catch {
      // Ignorar error
    }
    setIsGuestMode(false);
    // Al salir, olvidar la sección actual (suele ser Perfil) para que la próxima entrada empiece en el Inicio
    setCurrentView('dashboard');
  };

  // Detect Password Recovery Event from Supabase Link
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setResetPasswordState('update');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Al cerrar sesión (había usuario y ya no), volver al Inicio para la próxima entrada
  const hadUserRef = useRef(false);
  useEffect(() => {
    if (user) {
      hadUserRef.current = true;
    } else if (hadUserRef.current) {
      hadUserRef.current = false;
      setCurrentView('dashboard');
    }
  }, [user, setCurrentView]);

  // Limpiar modo invitado si el usuario inicia sesión formalmente
  useEffect(() => {
    if (user) {
      try {
        localStorage.removeItem('mcu_guest_mode');
      } catch {
        // Ignorar
      }
      setIsGuestMode(false);
    }
  }, [user]);

  const isLibraryView =
    currentView === 'catalog' ||
    currentView === 'movies' ||
    currentView === 'series' ||
    currentView === 'specials';
  const mainViewKey = isLibraryView ? 'library' : currentView;

  // Resetear el scroll hacia arriba cuando cambia la vista principal (sin recargar ni saltar al filtrar dentro del Catálogo)
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const rId = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });

    return () => cancelAnimationFrame(rId);
  }, [mainViewKey]);

  // Si está en flujo de restablecimiento de contraseña
  if (resetPasswordState) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#0C0D17] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-[#C81D25] border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <ResetPasswordView
          mode={resetPasswordState}
          onBackToLogin={() => setResetPasswordState(null)}
          onPasswordUpdated={() => {
            setResetPasswordState(null);
            setCurrentView('dashboard');
          }}
        />
      </Suspense>
    );
  }

  // Si está resolviendo la sesión de Supabase inicialmente
  if (authLoading && !isGuestMode && currentView !== 'privacy' && currentView !== 'terms') {
    return (
      <div className="min-h-screen bg-[#0C0D17] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C81D25] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Si el usuario no ha iniciado sesión y no ha elegido entrar como invitado -> Página de Login (salvo que navegue a una vista legal pública)
  if (!user && !isGuestMode && currentView !== 'privacy' && currentView !== 'terms') {
    return (
      <>
        <LoginView
          onContinueAsGuest={handleEnterGuest}
          onForgotPassword={() => setResetPasswordState('request')}
        />
        <CookieConsentBanner />
        <AvatarUpdateNotice />
      </>
    );
  }

  return (
    <>
      {/* Main Page Container with Custom Linear Gradient Background */}
      <div
        className={`min-h-screen ${
          currentView === 'doomsday'
            ? 'bg-black text-white'
            : 'bg-crextio-dashboard-gradient text-white'
        } font-sans flex flex-col items-center px-5 py-3 sm:p-6 lg:px-6 lg:py-3 xl:px-8 xl:py-4 pb-28 md:pb-6 lg:pb-3 xl:pb-4 transition-colors duration-500`}
      >
        <div
          className="w-full max-w-[1580px] 3xl:max-w-[1800px] flex-1 flex flex-col space-y-2.5 sm:space-y-3.5 xl:space-y-4"
        >
          {/* Topbar Horizontal Navigation */}
          <Topbar
            currentView={currentView}
            onSelectView={(view) => setCurrentView(view)}
            onOpenSettingsModal={() => setCurrentView('profile')}
            onExitGuestMode={handleExitGuest}
            hideOnMobile={['dashboard', 'catalog', 'movies', 'series', 'specials', 'roadmap', 'doomsday', 'profile'].includes(currentView)}
          />

          {/* Active View Router Content */}
          <main className="flex-1" key={mainViewKey}>
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center py-20">
                  <div className="w-8 h-8 border-2 border-[#C81D25] border-t-transparent rounded-full animate-spin" />
                </div>
              }
            >
              {currentView === 'dashboard' && (
                <DashboardView
                  onNavigate={(v) => setCurrentView(v)}
                />
              )}

              {isLibraryView && (
                <LibraryView
                  view={currentView}
                  onSelectView={(v) => setCurrentView(v)}
                />
              )}

              {currentView === 'upcoming' && (
                <UpcomingView />
              )}

              {currentView === 'profile' && (
                <ProfileView onExitGuestMode={handleExitGuest} onNavigate={(v) => setCurrentView(v)} />
              )}

              {currentView === 'privacy' && (
                <PrivacyPolicyView />
              )}

              {currentView === 'terms' && (
                <TermsOfServiceView />
              )}

              {currentView === 'doomsday' && (
                <DoomsdayRoadmapView
                  onBackToDashboard={() => setCurrentView('dashboard')}
                  onNavigate={(v) => setCurrentView(v)}
                />
              )}

              {currentView === 'roadmap' && (
                <RoadmapView
                  onBackToDashboard={() => setCurrentView('dashboard')}
                  onNavigate={(v) => setCurrentView(v)}
                />
              )}
            </Suspense>
          </main>

          {/* Footer: solo en Perfil */}
          {currentView === 'profile' && <Footer />}

        </div>

      </div>

      {/* Barra de navegación inferior (solo celular). */}
      {/* En Perfil no se muestra: se vuelve con la flecha */}
      {currentView !== 'profile' && (
        <MobileTabBar
          currentView={currentView}
          onSelectView={(view) => setCurrentView(view)}
        />
      )}

      {/* Floating Modals & Cookie Banner */}
      <DetailModal
        item={activeDetailItem}
        onClose={closeDetailModal}
      />

      <CookieConsentBanner />
      <AvatarUpdateNotice />
    </>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <MCUProvider>
        <TrackerMainApp />
      </MCUProvider>
    </MotionConfig>
  );
}

export default App;
