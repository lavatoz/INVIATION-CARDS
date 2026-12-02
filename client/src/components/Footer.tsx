import React from 'react';
import { Heart } from 'lucide-react';

interface FooterProps {
  onNavigate?: (view: 'landing' | 'login' | 'register' | 'dashboard') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const scrollTo = (id: string) => {
    if (onNavigate) onNavigate('landing');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <footer className="bg-ivory-surface border-t border-sand-border mt-auto py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pb-8 border-b border-sand-border/70">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="w-7 h-7 rounded-sm bg-forest text-ivory font-serif text-sm flex items-center justify-center">
                വി
              </span>
              <span className="font-serif text-xl tracking-tight text-forest font-semibold">
                Kalyanam
              </span>
            </div>
            <p className="text-xs text-charcoal-muted max-w-sm leading-relaxed">
              Thoughtfully crafted digital wedding invitations blending traditional Kerala heritage with timeless editorial elegance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:justify-center gap-4 sm:gap-8 text-xs text-charcoal uppercase tracking-wider font-medium">
            <button
              type="button"
              onClick={() => scrollTo('templates')}
              className="text-left hover:text-forest transition-colors"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="text-left hover:text-forest transition-colors"
            >
              How It Works
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="text-left hover:text-forest transition-colors"
              >
                Create Invitation
              </button>
            )}
          </div>

          <div className="md:text-right space-y-1 text-xs text-charcoal-muted">
            <p className="font-serif italic text-forest text-sm">
              "രണ്ട് മനസ്സുകളുടെ പവിത്രമായ സംഗമം"
            </p>
            <p className="text-[11px]">English &amp; Malayalam Bilingual Invitations</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-charcoal-muted gap-2">
          <p>© {new Date().getFullYear()} Kalyanam Digital Wedding Invitations.</p>
          <p className="inline-flex items-center space-x-1.5 font-serif italic text-forest">
            <span>Crafted with care</span>
            <Heart className="w-3 h-3 fill-forest text-forest" />
            <span>ശുഭവിവാഹം</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
