import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Search,
  Copy,
  Mail,
  Briefcase,
  Calendar,
  MessageSquare,
  FileText,
  Users,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AuthShell from '../../components/AuthShell';
import { publicPreviewService } from '../../services/publicPreviewService';
import {
  Accordion,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Tabs,
} from '../../components/ui';

const ROLE_TAB_ITEMS = [
  { value: 'student', label: 'Student' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'admin', label: 'Admin' },
];

const PILLAR_ICONS = {
  roles: Users,
  'jobs-mous': FileText,
  'events-notices': Calendar,
  chat: MessageSquare,
};

const SUPPORT_EMAIL = 'alumni@spuvvn.edu';

/**
 * Pre-login portal home and direct role-based sign-in experience.
 */
const LoginPage = () => {
  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const landing = useMemo(() => publicPreviewService.getLandingData(), []);

  const [previewRole, setPreviewRole] = useState('student');
  const [loginRole, setLoginRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [faqQuery, setFaqQuery] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSending, setResetSending] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' });

  // Scroll cleanly to hash targets when coming from /register or role pages
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  }, [location.hash]);

  const activePreview = landing.roles[previewRole] || landing.roles.student;

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return landing.faqs;
    return landing.faqs.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
    );
  }, [faqQuery, landing.faqs]);

  const handleSignIn = async (data) => {
    setAuthError('');
    setIsSubmitting(true);
    const ok = await login(data.email.trim(), data.password, loginRole);
    setIsSubmitting(false);
    if (ok) {
      navigate(from, { replace: true });
    } else {
      setAuthError('Invalid credentials or role mismatch. Please verify your email and role.');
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

  const scrollToPortals = () => {
    const el = document.getElementById('portals');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      toast.success('Support email copied to clipboard');
    } catch {
      toast.success(SUPPORT_EMAIL);
    }
  };

  return (
    <AuthShell fullContainer backTo={null}>
      {/* Hero Section */}
      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              {landing.hero.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">
              {landing.hero.headline}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              {landing.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={scrollToPortals}
                rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                Login
              </Button>
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Register
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Portals: Interactive Role Preview + Direct Sign-In */}
      <section id="portals" className="scroll-mt-20 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Interactive Role Preview */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Portals
                </p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                  Explore each workspace
                </h2>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  Switch roles to inspect capabilities or jump straight into a dedicated login page.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs
                  items={ROLE_TAB_ITEMS}
                  value={previewRole}
                  onChange={(val) => {
                    setPreviewRole(val);
                    setLoginRole(val);
                  }}
                  variant="segmented"
                />
                <Badge variant="neutral">{activePreview.badge}</Badge>
              </div>

              <Card padding="p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {activePreview.label} Workspace
                    </h3>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      {activePreview.summary}
                    </p>
                  </div>

                  {/* Capabilities */}
                  <ul className="space-y-2.5">
                    {activePreview.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-500"
                          strokeWidth={2}
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Lightweight Workspace Preview */}
                  <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4">
                    <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Workspace Preview · {activePreview.previewMetric.label}
                      </span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                        {activePreview.previewMetric.value}
                      </span>
                    </div>
                    <div className="mt-3 divide-y divide-zinc-200 dark:divide-zinc-800">
                      {activePreview.previewItems.map((item) => (
                        <div
                          key={item.title}
                          className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                              {item.meta}
                            </p>
                          </div>
                          <Badge variant="neutral">{item.tag}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Role login actions + registration */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Link to={activePreview.loginPath}>
                      <Button
                        variant="primary"
                        size="sm"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />}
                      >
                        {activePreview.ctaLabel}
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button variant="secondary" size="sm">
                        New Member Registration
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>

              {/* Quick direct links to all 3 dedicated portals */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Link
                  to="/login/student"
                  className="card card-hover flex items-center justify-between px-4 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                    Student Login
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
                </Link>
                <Link
                  to="/login/alumni"
                  className="card card-hover flex items-center justify-between px-4 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                    Alumni Login
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
                </Link>
                <Link
                  to="/login/admin"
                  className="card card-hover flex items-center justify-between px-4 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
                    Admin Login
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            {/* Direct Unified Login Form */}
            <div className="lg:col-span-5">
              <Card padding="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      Sign in
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Choose your role and enter your portal credentials.
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <Tabs
                    items={ROLE_TAB_ITEMS}
                    value={loginRole}
                    onChange={(val) => {
                      setLoginRole(val);
                      setAuthError('');
                    }}
                    variant="segmented"
                    className="w-full justify-between"
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/25 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
                  >
                    {authError}
                  </div>
                )}

                <form className="mt-5 space-y-4" onSubmit={handleSubmit(handleSignIn)} noValidate>
                  <Input
                    id="portal-email"
                    type="email"
                    label="Email address"
                    placeholder={`${loginRole}@spuvvn.edu`}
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
                        htmlFor="portal-password"
                        className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        Password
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
                        id="portal-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        autoComplete="current-password"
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

                  <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
                    Continue as {loginRole.charAt(0).toUpperCase() + loginRole.slice(1)}
                  </Button>
                </form>

                <div className="mt-5 border-t border-zinc-200 dark:border-zinc-800 pt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span>Need a student or alumni account?</span>
                  <Link
                    to={loginRole === 'alumni' ? '/register?role=alumni' : '/register?role=student'}
                    className="font-medium text-accent-600 dark:text-accent-500 hover:underline"
                  >
                    Register
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules: 3 Roles, Jobs & MOUs, Events & Notices, 1-on-1 Chat */}
      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Platform Modules
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              Built around clarity, not noise
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {landing.pillars.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.key] || FileText;
              return (
                <Card key={pillar.key} padding="p-5">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {pillar.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust & Highlights: Featured MOUs, Events Preview, Mentorship Stories */}
      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* MOUs */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Institutional Partnerships
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
                    Featured MOU highlights
                  </h2>
                </div>
                <Badge variant="neutral">Verified</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {landing.mous.map((mou) => (
                  <Card key={mou.id} padding="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {mou.organization}
                      </h3>
                      <span className="shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {mou.validity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-accent-600 dark:text-accent-500">
                      {mou.focus}
                    </p>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {mou.benefit}
                    </p>
                  </Card>
                ))}
              </div>
            </div>

            {/* Events preview */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Campus & Online Calendar
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
                    Upcoming events preview
                  </h2>
                </div>
                <Badge variant="neutral">RSVP in Portal</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {landing.events.map((evt) => (
                  <Card key={evt.id} padding="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {evt.title}
                      </h3>
                      <Badge variant="neutral">{evt.category}</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {evt.date} · {evt.mode}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Mentorship Stories */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Mentorship Outcomes
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
              Stories from the community
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {landing.stories.map((story) => (
                <Card key={story.id} padding="p-5" className="flex flex-col justify-between">
                  <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    “{story.quote}”
                  </p>
                  <div className="mt-5 border-t border-zinc-200 dark:border-zinc-800 pt-3">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {story.student}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {story.studentMeta}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                      {story.mentor}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works & About Portal */}
      <section id="how-it-works" className="scroll-mt-20 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8 space-y-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              How Alumni Connect Works
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              From sign-up to meaningful mentorship
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {landing.steps.map((item) => (
                <Card key={item.step} padding="p-5">
                  <span className="text-xs font-semibold tabular-nums text-accent-600 dark:text-accent-500">
                    {item.step}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {item.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          <Card id="about-portal" padding="p-6 sm:p-8" className="scroll-mt-20">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  About Portal
                </p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
                  Built for Sardar Patel University
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Alumni Connect serves as the institutional bridge between current students in
                  Vallabh Vidyanagar and SPU graduates worldwide—centralizing verified mentorship,
                  career referrals, active MOUs, and university announcements in one accessible
                  platform.
                </p>
              </div>
              <div className="md:col-span-4 flex flex-wrap md:justify-end gap-2.5">
                <Link to="/register">
                  <Button variant="primary">New Member Registration</Button>
                </Link>
                <Button variant="secondary" onClick={() => setShowContactModal(true)}>
                  Help Center
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Help Center / Searchable FAQ */}
      <section id="faq" className="scroll-mt-20">
        <div id="help-center" className="mx-auto max-w-container px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Help Center & FAQ
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                Frequently asked questions
              </h2>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                Search common answers about registration, verification, mentorship chats, and MOUs.
              </p>
              <div className="mt-5">
                <Input
                  id="faq-search"
                  type="search"
                  aria-label="Search frequently asked questions"
                  placeholder="Search questions (e.g. mentor, password, MOU)..."
                  leftIcon={<Search className="h-4 w-4" strokeWidth={1.75} />}
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                />
              </div>
              <div className="mt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowContactModal(true)}
                  leftIcon={<Mail className="h-4 w-4" strokeWidth={1.75} />}
                >
                  Contact portal support
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {filteredFaqs.length > 0 ? (
                <Accordion items={filteredFaqs} defaultOpenIndex={0} />
              ) : (
                <EmptyState
                  icon={Search}
                  title="No matching questions"
                  description="Try clearing your search filter or reach out to SPU Alumni support."
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setFaqQuery('')}>
                      Reset search
                    </Button>
                  }
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Reset password"
        description="Enter your registered email address and we will send you a password reset link."
        size="sm"
      >
        <form onSubmit={handlePasswordReset} className="space-y-4">
          <Input
            id="landing-reset-email"
            type="email"
            label="Email address"
            required
            placeholder="you@spuvvn.edu"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setShowForgotModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={resetSending}>
              Send reset link
            </Button>
          </div>
        </form>
      </Modal>

      {/* Help Center Modal */}
      <Modal
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        title="SPU Alumni Connect Help Center"
        description="Need help verifying your batch record or recovering account access?"
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Portal Support Email
              </p>
              <p className="mt-0.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {SUPPORT_EMAIL}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Copy className="h-3.5 w-3.5" strokeWidth={1.75} />}
              onClick={copySupportEmail}
            >
              Copy
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Include your full name, graduation year or enrollment ID, and department so university
            administrators can verify your record promptly.
          </p>
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={() => setShowContactModal(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </AuthShell>
  );
};

export default LoginPage;
