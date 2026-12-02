import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, User, Sparkles, Menu, X } from 'lucide-react';

export type AppView = 'landing' | 'login' | 'register' | 'forgot-password' | 'reset-password' | 'dashboard' | 'studio' | 'public';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onCreateInvitation?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onCreateInvitation,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (currentView !== 'landing') {
      onNavigate('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrimaryCreate = () => {
    setMobileMenuOpen(false);
    if (onCreateInvitation) {
      onCreateInvitation();
    } else {
      onNavigate(isAuthenticated ? 'studio' : 'register');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-sand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Brand Logo & Editorial Wordmark */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('landing');
            }}
            className="flex items-center space-x-3 text-left group transition-all"
          >
            <div className="w-10 h-10 rounded-sm bg-forest flex items-center justify-center text-ivory font-serif text-xl border border-sand shadow-xs">
              വി
            </div>
            <div>
              <span className="block font-serif text-xl tracking-tight text-forest group-hover:text-forest-light transition-colors font-semibold">
                Kalyanam
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-charcoal-muted">
                Bespoke Digital Invitations
              </span>
            </div>
          </button>

          {/* Desktop Center Anchor Links */}
          <div className="hidden md:flex items-center space-x-7">
            <button
              type="button"
              onClick={() => scrollToSection('templates')}
              className="text-xs uppercase tracking-widest text-charcoal hover:text-forest font-medium transition-colors"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-xs uppercase tracking-widest text-charcoal hover:text-forest font-medium transition-colors"
            >
              How It Works
            </button>
          </div>

          {/* Desktop Right Navigation Controls */}
          <nav className="hidden md:flex items-center space-x-3 sm:space-x-4">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`inline-flex items-center space-x-2 px-4 py-2 text-xs uppercase tracking-wider font-medium rounded-sm transition-all ${
                    currentView === 'dashboard'
                      ? 'bg-forest text-ivory'
                      : 'text-charcoal hover:bg-sand/40'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={handlePrimaryCreate}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-sand/50 hover:bg-sand text-forest border border-sand-border rounded-sm transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Create Invitation</span>
                </button>

                <div className="flex items-center space-x-2 px-3 py-1 bg-sand/30 rounded-sm border border-sand/60 text-xs text-charcoal">
                  <User className="w-3.5 h-3.5 text-forest" />
                  <span className="font-medium">{user?.fullName.split(' ')[0]}</span>
                </div>

                <button
                  onClick={async () => {
                    await logout();
                    onNavigate('landing');
                  }}
                  className="inline-flex items-center space-x-1.5 px-2.5 py-2 text-xs uppercase tracking-wider text-charcoal-muted hover:text-forest transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('login')}
                  className={`px-4 py-2 text-xs uppercase tracking-widest font-medium rounded-sm transition-all ${
                    currentView === 'login'
                      ? 'text-forest font-semibold border-b-2 border-forest'
                      : 'text-charcoal hover:text-forest'
                  }`}
                >
                  Sign In
                </button>

                <button
                  onClick={handlePrimaryCreate}
                  className="px-5 py-2.5 text-xs uppercase tracking-widest font-semibold bg-forest text-ivory hover:bg-forest-light rounded-sm transition-all shadow-sm border border-forest-dark inline-flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Create Invitation</span>
                </button>
              </>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-sm text-charcoal hover:bg-sand/40"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-sand-border space-y-3 animate-fadeIn">
            <button
              type="button"
              onClick={() => scrollToSection('templates')}
              className="block w-full text-left px-2 py-2 text-xs uppercase tracking-widest text-charcoal hover:text-forest font-medium"
            >
              Browse Templates
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left px-2 py-2 text-xs uppercase tracking-widest text-charcoal hover:text-forest font-medium"
            >
              How It Works
            </button>
            <div className="pt-2 border-t border-sand-border/60 flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full py-2.5 px-4 bg-sand/40 text-forest text-xs uppercase tracking-widest font-semibold rounded-sm text-center"
                  >
                    My Dashboard
                  </button>
                  <button
                    onClick={handlePrimaryCreate}
                    className="w-full py-2.5 px-4 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm text-center"
                  >
                    Create Invitation
                  </button>
                  <button
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await logout();
                      onNavigate('landing');
                    }}
                    className="w-full py-2 text-xs uppercase tracking-widest text-charcoal-muted text-center"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('login');
                    }}
                    className="w-full py-2.5 px-4 border border-sand-border bg-ivory text-charcoal text-xs uppercase tracking-widest font-semibold rounded-sm text-center"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handlePrimaryCreate}
                    className="w-full py-2.5 px-4 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm text-center"
                  >
                    Create Your Invitation
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
