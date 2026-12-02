import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Lock, Mail, AlertCircle, ArrowRight, Sparkles, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import { getTemplateById } from '../data/templates';

interface LoginPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'forgot-password' | 'dashboard') => void;
}

function toSafeAuthError(err: any, fallback: string): string {
  const msg = typeof err?.message === 'string' ? err.message.trim() : '';
  if (!msg) return fallback;
  if (/Unable to reach backend API|Failed to fetch|NetworkError/i.test(msg)) {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }
  if (/HTML error page|500|502|503|Internal Server Error|Prisma|ECONN|stack/i.test(msg)) {
    return fallback;
  }
  return msg;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const pendingTemplateId = localStorage.getItem('pending_template_id');
  const pendingTemplate = pendingTemplateId ? getTemplateById(pendingTemplateId) : null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.login({ email: trimmedEmail, password });
      if (response.success && response.data) {
        setSuccessMessage('Signed in successfully! Opening your Wedding Studio...');
        login(response.data.token, response.data.user);
        onNavigate('dashboard');
      } else {
        setError(response.message || 'Invalid email or password.');
      }
    } catch (err: any) {
      setError(toSafeAuthError(err, 'Sign in failed. Please check your credentials and try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-ivory-surface p-8 sm:p-10 rounded-sm border border-sand-border shadow-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-sm bg-forest flex items-center justify-center text-ivory font-serif text-2xl mb-4 border border-sand">
            വി
          </div>
          <h2 className="text-2xl font-serif text-forest">Owner Sign In</h2>
          <p className="text-xs text-charcoal-muted mt-1 uppercase tracking-wider">
            Access Your Wedding Suite
          </p>
        </div>

        {/* Pending Template Notice */}
        {pendingTemplate && (
          <div className="mb-5 p-3 bg-sand/30 border border-sand-border rounded-sm flex items-center space-x-2 text-forest text-xs">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>
              Selected template <strong>{pendingTemplate.name}</strong> will be applied after sign in.
            </span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 rounded-sm flex items-start space-x-2 text-emerald-900 text-xs leading-relaxed">
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-sm flex items-start space-x-2 text-red-800 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-ivory border border-sand-border rounded-sm text-sm text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs uppercase tracking-wider text-charcoal font-medium">
                Password
              </label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs text-forest font-medium hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-ivory border border-sand-border rounded-sm text-sm text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center justify-center space-x-2 border border-forest-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Switch to Register */}
        <div className="mt-8 pt-6 border-t border-sand-border/60 text-center">
          <p className="text-xs text-charcoal-muted">
            New wedding host?{' '}
            <button
              onClick={() => onNavigate('register')}
              className="text-forest font-semibold hover:underline"
            >
              Register as Wedding Owner
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
