import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Check, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthShell from './AuthShell';
import { Button, Card, Input, Modal, Tabs } from './ui';

const ROLE_SWITCH_ITEMS = [
  { value: 'student', label: 'Student' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'admin', label: 'Admin' },
];

/**
 * Shared role-based login page in the minimalist SPU design language.
 */
const RoleLoginView = ({
  role,
  title,
  subtitle,
  emailLabel = 'Email address',
  passwordLabel = 'Password',
  emailPlaceholder = 'Enter your email address',
  passwordPlaceholder = 'Enter your password',
  icon: Icon,
  featuresTitle = 'Included in this workspace',
  features = [],
  showRegisterPrompt = true,
  registerLabel = 'Create an account',
  adminNote,
}) => {
  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSending, setResetSending] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' });

  const onSubmit = async (data) => {
    setFormError('');
    setIsLoading(true);
    const success = await login(data.email.trim(), data.password, role);
    setIsLoading(false);
    if (success) {
      navigate(from, { replace: true });
    } else {
      setFormError('Unable to sign in. Verify your email, password, and selected portal role.');
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSending(true);
    const ok = await resetPassword(resetEmail.trim());
    setResetSending(false);
    if (ok) {
      setShowForgotModal(false);
      setResetEmail('');
    }
  };

  return (
    <AuthShell maxWidthClass="max-w-lg">
      <div className="space-y-6">
        {/* Role switcher */}
        <div className="flex justify-center">
          <Tabs
            items={ROLE_SWITCH_ITEMS}
            value={role}
            onChange={(nextRole) => navigate(`/login/${nextRole}`)}
            variant="segmented"
          />
        </div>

        <Card padding="p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            {Icon && (
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
            )}
            <div>
              <h1 className="font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
                {title}
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
            </div>
          </div>

          {adminNote && (
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{adminNote}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/25 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
            >
              {formError}
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              id={`${role}-email`}
              type="email"
              label={emailLabel}
              placeholder={emailPlaceholder}
              autoComplete="email"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Enter a valid email address',
                },
              })}
            />

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor={`${role}-password`}
                  className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {passwordLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id={`${role}-password`}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={passwordPlaceholder}
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={isLoading}
              rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              Sign in as {role.charAt(0).toUpperCase() + role.slice(1)}
            </Button>
          </form>

          {showRegisterPrompt && (
            <div className="mt-6 border-t border-zinc-200 dark:border-zinc-800 pt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>New to SPU Alumni Connect?</span>
              <Link
                to={`/register?role=${role}`}
                className="font-medium text-accent-600 dark:text-accent-500 hover:underline"
              >
                {registerLabel}
              </Link>
            </div>
          )}
        </Card>

        {features.length > 0 && (
          <Card padding="p-5 sm:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {featuresTitle}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {features.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-500"
                    strokeWidth={2}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Reset your password"
        description="Enter your registered email address and we will send a password reset link."
        size="sm"
      >
        <form onSubmit={handlePasswordReset} className="space-y-4">
          <Input
            id={`${role}-reset-email`}
            type="email"
            label="Email address"
            required
            placeholder={emailPlaceholder}
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowForgotModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={resetSending}>
              Send reset link
            </Button>
          </div>
        </form>
      </Modal>
    </AuthShell>
  );
};

export default RoleLoginView;
