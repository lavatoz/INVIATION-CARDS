import React, { useEffect, useState } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../services/api';

interface ResetPasswordPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'forgot-password' | 'dashboard') => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigate }) => {
  const token = new URLSearchParams(window.location.search).get('token')?.trim() || '';

  const [isValidating, setIsValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const checkToken = async () => {
      if (!token) {
        setTokenValid(false);
        setTokenError('No password reset token was provided in the link.');
        setIsValidating(false);
        return;
      }

      try {
        const res = await api.validateResetToken(token);
        if (!active) return;
        if (res.success) {
          setTokenValid(true);
        } else {
          setTokenValid(false);
          setTokenError(res.message || 'This password reset link is invalid or has expired.');
        }
      } catch (err: any) {
        if (!active) return;
        setTokenValid(false);
        setTokenError(err.message || 'This password reset link is invalid or has expired.');
      } finally {
        if (active) setIsValidating(false);
      }
    };

    void checkToken();
    return () => {
      active = false;
    };
  }, [token]);

  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setSuccessMessage(null);

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.resetPassword(token, newPassword);
      if (res.success) {
        setSuccessMessage(
          res.message || 'Your password has been reset successfully. You can now sign in.'
        );
      } else {
        setError(res.message || 'Unable to reset password.');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to reset password right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-ivory-surface p-8 sm:p-10 rounded-sm border border-sand-border shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-sm bg-forest flex items-center justify-center text-ivory font-serif text-2xl mb-4 border border-sand">
            വി
          </div>
          <h2 className="text-2xl font-serif text-forest">Set New Password</h2>
          <p className="text-xs text-charcoal-muted mt-1 uppercase tracking-wider">
            Choose a Secure Password
          </p>
        </div>

        {isValidating ? (
          <div className="py-8 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-forest mx-auto" />
            <p className="text-xs text-charcoal-muted">Verifying reset link...</p>
          </div>
        ) : !tokenValid ? (
          <div className="space-y-6">
            <div className="p-4 bg-red-50 border border-red-200 rounded-sm flex items-start space-x-2 text-red-800 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{tokenError || 'This password reset link is invalid or has expired.'}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="w-full py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all"
            >
              Request a New Reset Link
            </button>
          </div>
        ) : successMessage ? (
          <div className="space-y-6">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-sm flex items-start space-x-2 text-emerald-900 text-xs leading-relaxed">
              <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="w-full py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center justify-center space-x-2"
            >
              <span>Sign In with New Password</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-sm flex items-start space-x-2 text-red-800 text-xs leading-relaxed">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
                New Password <span className="text-charcoal-muted/60 text-[10px]">(min. 8 characters)</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-charcoal-muted" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-ivory border border-sand-border rounded-sm text-sm text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal transition-colors focus:outline-none"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal font-medium mb-1.5">
                Confirm New Password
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
              className="w-full mt-2 py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center justify-center space-x-2 border border-forest-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSubmitting ? 'Resetting Password...' : 'Reset Password'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-sand-border/60 text-center">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center space-x-1.5 text-xs text-forest font-semibold hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </button>
        </div>
      </div>
    </div>
  );
};
