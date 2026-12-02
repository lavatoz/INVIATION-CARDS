import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Lock,
  Mail,
  User,
  Phone,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { getTemplateById } from '../data/templates';

interface RegisterPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'dashboard') => void;
}

type PasswordStrength = {
  label: 'Weak' | 'Medium' | 'Strong';
  score: number;
  barClass: string;
  textClass: string;
};

function evaluatePasswordStrength(password: string): PasswordStrength {
  let checks = 0;
  if (password.length >= 8) checks++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) checks++;
  if (/[0-9]/.test(password)) checks++;
  if (/[^A-Za-z0-9]/.test(password)) checks++;
  if (password.length >= 12) checks++;

  if (password.length < 8 || checks <= 2) {
    return {
      label: 'Weak',
      score: 1,
      barClass: 'bg-red-500',
      textClass: 'text-red-700',
    };
  }
  if (checks <= 3) {
    return {
      label: 'Medium',
      score: 2,
      barClass: 'bg-amber-500',
      textClass: 'text-amber-700',
    };
  }
  return {
    label: 'Strong',
    score: 3,
    barClass: 'bg-emerald-600',
    textClass: 'text-emerald-700',
  };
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

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const pendingTemplateId = localStorage.getItem('pending_template_id');
  const pendingTemplate = pendingTemplateId ? getTemplateById(pendingTemplateId) : null;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(password);
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setSuccessMessage(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setError('Full name, email address, and password are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.register({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        phoneNumber: phoneNumber.trim() ? phoneNumber.trim() : undefined,
      });

      if (response.success && response.data) {
        const { token, user } = response.data;
        setSuccessMessage('Account created successfully! Opening your Wedding Studio...');
        setTimeout(() => {
          login(token, user);
          onNavigate('dashboard');
        }, 500);
      } else {
        setError(response.message || 'Registration failed. Please check your details.');
      }
    } catch (err: any) {
      setError(toSafeAuthError(err, 'Unable to create your account right now. Please try again.'));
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
          <h2 className="text-2xl font-serif text-forest">Owner Registration</h2>
          <p className="text-xs text-charcoal-muted mt-1 uppercase tracking-wider">
            Create Your Wedding Management Account
          </p>
        </div>

        {/* Pending Template Notice */}
        {pendingTemplate && (
          <div className="mb-5 p-3 bg-sand/30 border border-sand-border rounded-sm flex items-center space-x-2 text-forest text-xs">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>
              Selected template <strong>{pendingTemplate.name}</strong> is saved and ready for your invitation.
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Menon / Ananya Nair"
                className="w-full pl-10 pr-4 py-2.5 bg-ivory border border-sand-border rounded-sm text-sm text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest transition-colors"
              />
            </div>
          </div>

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
            <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
              Phone Number <span className="text-charcoal-muted/60 text-[10px] lowercase">(optional)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-4 py-2.5 bg-ivory border border-sand-border rounded-sm text-sm text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
              Password <span className="text-charcoal-muted/60 text-[10px]">(min. 8 characters)</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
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

            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-charcoal-muted">Password strength:</span>
                  <span className={`font-semibold ${strength.textClass}`}>
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= step ? strength.barClass : 'bg-sand/50'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[10px] text-charcoal-muted">
                  Use 8+ characters with uppercase, lowercase, numbers & symbols.
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-10 pr-10 py-2.5 bg-ivory border rounded-sm text-sm text-charcoal placeholder-charcoal-muted/60 focus:outline-none transition-colors ${
                  passwordsMismatch
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-sand-border focus:border-forest'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal transition-colors focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordsMismatch && (
              <p className="text-[11px] text-red-700 mt-1">
                Passwords do not match.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center justify-center space-x-2 border border-forest-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isSubmitting ? 'Creating Account...' : 'Register as Owner'}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Switch to Login */}
        <div className="mt-8 pt-6 border-t border-sand-border/60 text-center">
          <p className="text-xs text-charcoal-muted">
            Already registered?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="text-forest font-semibold hover:underline"
            >
              Sign In to Your Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
