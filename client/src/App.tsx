import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar, AppView } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { PublicInvitationPage } from './pages/PublicInvitationPage';
import { WeddingStudio } from './components/WeddingStudio/WeddingStudio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { api } from './services/api';

const MainLayout: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedInvitationId, setSelectedInvitationId] = useState<string | null>(null);
  const [studioInitialTemplateId, setStudioInitialTemplateId] = useState<string | null>(null);
  const [publicSlug, setPublicSlug] = useState<string | null>(null);

  // URL synchronization for direct links (e.g. /invitation/:slug)
  useEffect(() => {
    const handleUrlChange = () => {
      const pathname = window.location.pathname;
      if (pathname.startsWith('/invitation/')) {
        const slug = pathname.replace('/invitation/', '').split('/')[0].trim();
        if (slug) {
          setPublicSlug(slug);
          setCurrentView('public');
          return;
        }
      }

      if (pathname === '/login') {
        setCurrentView('login');
      } else if (pathname === '/register') {
        setCurrentView('register');
      } else if (pathname === '/forgot-password') {
        setCurrentView('forgot-password');
      } else if (pathname === '/reset-password') {
        setCurrentView('reset-password');
      } else if (pathname === '/dashboard') {
        setCurrentView('dashboard');
      }
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  const enterStudioForUser = async (forceDashboard = false) => {
    const pendingTemplateId = localStorage.getItem('pending_template_id');
    if (pendingTemplateId) {
      setSelectedInvitationId(null);
      setStudioInitialTemplateId(pendingTemplateId);
      setCurrentView('studio');
      window.history.pushState({}, '', '/dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (forceDashboard) {
      setCurrentView('dashboard');
      window.history.pushState({}, '', '/dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      const res = await api.getOwnerInvitations();
      const invitations = res.success && res.data?.invitations ? res.data.invitations : [];
      if (invitations.length > 0) {
        // Existing owner opens their invitation directly in Wedding Studio
        setSelectedInvitationId(invitations[0].id);
        setStudioInitialTemplateId(null);
        setCurrentView('studio');
      } else {
        // New owner enters Wedding Studio on template selection
        setSelectedInvitationId(null);
        setStudioInitialTemplateId(null);
        setCurrentView('studio');
      }
      window.history.pushState({}, '', '/dashboard');
    } catch {
      setCurrentView('dashboard');
      window.history.pushState({}, '', '/dashboard');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    // When returning to dashboard right after login/register, route directly into Unified Wedding Studio
    if (view === 'dashboard' && (currentView === 'login' || currentView === 'register')) {
      void enterStudioForUser(false);
      return;
    }

    setCurrentView(view);
    if (view === 'landing') {
      window.history.pushState({}, '', '/');
    } else if (view === 'login') {
      window.history.pushState({}, '', '/login');
    } else if (view === 'register') {
      window.history.pushState({}, '', '/register');
    } else if (view === 'forgot-password') {
      window.history.pushState({}, '', '/forgot-password');
    } else if (view === 'reset-password') {
      window.history.pushState({}, '', '/reset-password');
    } else if (view === 'dashboard' || view === 'studio') {
      window.history.pushState({}, '', '/dashboard');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTemplateForCreation = (templateId: string) => {
    localStorage.setItem('pending_template_id', templateId);
    if (isAuthenticated) {
      setSelectedInvitationId(null);
      setStudioInitialTemplateId(templateId);
      setCurrentView('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleNavigate('register');
    }
  };

  const handleStartCreation = () => {
    if (isAuthenticated) {
      setSelectedInvitationId(null);
      setStudioInitialTemplateId(localStorage.getItem('pending_template_id'));
      setCurrentView('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleNavigate('register');
    }
  };

  const handleOpenEditor = (invitationId: string) => {
    setSelectedInvitationId(invitationId);
    setStudioInitialTemplateId(null);
    setCurrentView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewPublic = (slug: string) => {
    setPublicSlug(slug);
    window.history.pushState({}, '', `/invitation/${slug}`);
    setCurrentView('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnFromPublic = () => {
    if (isAuthenticated) {
      void enterStudioForUser(true);
    } else {
      handleNavigate('landing');
    }
  };

  // Dedicated, uncluttered public website experience
  if (currentView === 'public' && publicSlug) {
    return (
      <ErrorBoundary onReset={handleReturnFromPublic}>
        <PublicInvitationPage
          slug={publicSlug}
          onNavigateHome={handleReturnFromPublic}
        />
      </ErrorBoundary>
    );
  }

  // Dedicated Unified Wedding Studio workspace (own top navigation & sidebar)
  if (currentView === 'studio' && isAuthenticated) {
    return (
      <ErrorBoundary onReset={() => setCurrentView('dashboard')}>
        <WeddingStudio
          invitationId={selectedInvitationId}
          initialTemplateId={studioInitialTemplateId}
          onInvitationCreated={(newId) => setSelectedInvitationId(newId)}
          onBackToDashboard={() => {
            setCurrentView('dashboard');
            window.history.pushState({}, '', '/dashboard');
          }}
          onViewPublic={handleViewPublic}
          onLogout={() => {
            logout();
            handleNavigate('landing');
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-ivory text-charcoal">
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onCreateInvitation={handleStartCreation}
      />

      <main className="flex-1">
        <ErrorBoundary onReset={() => handleNavigate('landing')}>
          {currentView === 'landing' && (
            <LandingPage
              onNavigate={handleNavigate}
              onSelectTemplateForCreation={handleSelectTemplateForCreation}
              onStartCreation={handleStartCreation}
            />
          )}
          {currentView === 'login' && <LoginPage onNavigate={handleNavigate} />}
          {currentView === 'register' && <RegisterPage onNavigate={handleNavigate} />}
          {currentView === 'forgot-password' && <ForgotPasswordPage onNavigate={handleNavigate} />}
          {currentView === 'reset-password' && <ResetPasswordPage onNavigate={handleNavigate} />}
          {currentView === 'dashboard' && (
            <DashboardPage
              onNavigate={handleNavigate}
              onCreateNew={handleStartCreation}
              onOpenEditor={handleOpenEditor}
              onViewPublic={handleViewPublic}
            />
          )}
        </ErrorBoundary>
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <MainLayout />
      </ErrorBoundary>
    </AuthProvider>
  );
};

export default App;
