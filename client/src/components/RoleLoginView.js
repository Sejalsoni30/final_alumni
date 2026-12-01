import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from './LoadingSpinner';
import AuthShell from './AuthShell';
import { Eye, EyeOff, Mail, Lock, CheckCircle2, HelpCircle, X } from 'lucide-react';

/**
 * Shared role-based login form matching the SPU Alumni Connect design system.
 */
const RoleLoginView = ({
  role,
  title,
  subtitle,
  emailLabel = 'Email Address',
  passwordLabel = 'Password',
  emailPlaceholder,
  passwordPlaceholder = 'Enter your password',
  icon: Icon,
  accent,
  featuresTitle,
  features,
  showRegisterPrompt = true,
  registerLabel = 'Create an account',
  adminNote,
}) => {
  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSending, setResetSending] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    const success = await login(data.email, data.password, role);
    if (success) {
      navigate(from, { replace: true });
    }
    setIsLoading(false);
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSending(true);
    const ok = await resetPassword(resetEmail);
    setResetSending(false);
    if (ok) {
      setShowForgotModal(false);
      setResetEmail('');
    }
  };

  return (
    <AuthShell activeRole={role}>
      <div className="relative overflow-hidden rounded-[28px] border border-white/75 bg-white/95 p-6 text-slate-900 shadow-[0_24px_60px_-14px_rgba(2,6,23,0.6)] backdrop-blur-2xl sm:p-8">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent.topBar}`}
        />

        <div className="text-center">
          <div className="flex justify-center">
            <div
              className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl ring-1 ${accent.iconWrap}`}
            >
              <Icon className="h-8 w-8" />
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
        </div>

        <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor={`${role}-email`} className="block text-sm font-semibold text-slate-700 mb-1.5">
              {emailLabel}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <Mail className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id={`${role}-email`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Invalid email address',
                  },
                })}
                type="email"
                autoComplete="email"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 pl-10 text-sm text-slate-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                placeholder={emailPlaceholder}
                disabled={isLoading}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-error-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor={`${role}-password`} className="block text-sm font-semibold text-slate-700">
                {passwordLabel}
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className={`text-xs font-semibold ${accent.link} hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded`}
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <Lock className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id={`${role}-password`}
                {...register('password', {
                  required: 'Password is required',
                })}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 pl-10 pr-10 text-sm text-slate-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                placeholder={passwordPlaceholder}
                disabled={isLoading}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus-visible:outline-none focus-visible:text-slate-800"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-error-600">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${accent.submit}`}
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="small" className="mr-2" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        {showRegisterPrompt && (
          <p className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{' '}
            <Link to="/register" className={`font-semibold ${accent.link} hover:underline`}>
              {registerLabel}
            </Link>
          </p>
        )}

        {adminNote && (
          <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-center text-xs text-slate-600">
            {adminNote}
          </p>
        )}

        {/* Role Features */}
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {featuresTitle}
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-slate-700 sm:text-sm">
            {features.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${accent.check}`} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-900 p-6 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-amber-400/15 p-2 text-amber-300">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">Password Recovery</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close password recovery dialog"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Enter your registered email address and Firebase Auth will send you a password reset link.
            </p>
            <form onSubmit={handlePasswordReset} className="mt-4 space-y-4">
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder={emailPlaceholder}
                className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-amber-300 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetSending}
                  className="rounded-xl bg-amber-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-200 disabled:opacity-60"
                >
                  {resetSending ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthShell>
  );
};

export default RoleLoginView;
