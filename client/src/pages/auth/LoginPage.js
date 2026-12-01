import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Users,
  Briefcase,
  Shield,
  ArrowRight,
  Info,
  HelpCircle,
  CheckCircle2,
  Globe,
  X,
  Sparkles,
  Mail,
  UserPlus,
} from 'lucide-react';

const ROLE_CARDS = [
  {
    id: 'student',
    to: '/login/student',
    title: 'Student Login',
    badge: 'Current Students',
    description: 'Access alumni directory, job opportunities, MOUs, and notifications.',
    highlights: [
      'Browse Alumni Directory',
      'View Job Opportunities',
      'Access MOUs & Resources',
    ],
    cta: 'Login as Student',
    icon: Users,
    delayMs: 140,
    theme: {
      topBar: 'from-blue-500 via-indigo-500 to-cyan-400',
      iconWrap: 'bg-blue-50 text-blue-700 ring-blue-200/80 group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-500',
      badge: 'bg-blue-50 text-blue-700 border-blue-200/80',
      check: 'text-blue-600',
      button:
        'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 group-hover:from-blue-700 group-hover:to-indigo-700 group-hover:shadow-blue-600/35',
      spotlight: 'rgba(59, 130, 246, 0.14)',
      borderHover: 'hover:border-blue-300/80',
    },
  },
  {
    id: 'alumni',
    to: '/login/alumni',
    title: 'Alumni Login',
    badge: 'Graduates & Mentors',
    description: 'Connect with students, post jobs, view MOUs, and manage messages.',
    highlights: [
      'Network with Students',
      'Post & Manage Jobs',
      'Stay Updated',
    ],
    cta: 'Login as Alumni',
    icon: Briefcase,
    delayMs: 240,
    theme: {
      topBar: 'from-emerald-500 via-teal-500 to-green-400',
      iconWrap: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-500',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      check: 'text-emerald-600',
      button:
        'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/25 group-hover:from-emerald-700 group-hover:to-teal-700 group-hover:shadow-emerald-600/35',
      spotlight: 'rgba(16, 185, 129, 0.14)',
      borderHover: 'hover:border-emerald-300/80',
    },
  },
  {
    id: 'admin',
    to: '/login/admin',
    title: 'Admin Login',
    badge: 'University Staff',
    description: 'Manage users, content, analytics, and system administration.',
    highlights: [
      'User Management',
      'Content & Analytics',
      'Security & Settings',
    ],
    cta: 'Login as Admin',
    icon: Shield,
    delayMs: 340,
    theme: {
      topBar: 'from-violet-500 via-purple-500 to-fuchsia-400',
      iconWrap: 'bg-violet-50 text-violet-700 ring-violet-200/80 group-hover:bg-violet-600 group-hover:text-white group-hover:ring-violet-500',
      badge: 'bg-violet-50 text-violet-700 border-violet-200/80',
      check: 'text-violet-600',
      button:
        'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-600/25 group-hover:from-violet-700 group-hover:to-purple-700 group-hover:shadow-violet-600/35',
      spotlight: 'rgba(139, 92, 246, 0.14)',
      borderHover: 'hover:border-violet-300/80',
    },
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    title: 'Network Building',
    description: 'Connect with alumni and students worldwide.',
    icon: Users,
    accent: 'text-sky-300 bg-sky-400/15 ring-sky-300/20',
    delayMs: 420,
  },
  {
    title: 'Career Opportunities',
    description: 'Find and post job opportunities easily.',
    icon: Briefcase,
    accent: 'text-emerald-300 bg-emerald-400/15 ring-emerald-300/20',
    delayMs: 500,
  },
  {
    title: 'Knowledge Sharing',
    description: 'Share knowledge and stay updated.',
    icon: Award,
    accent: 'text-amber-300 bg-amber-400/15 ring-amber-300/20',
    delayMs: 580,
  },
  {
    title: 'University Partnerships',
    description: 'Access MOUs and collaborations.',
    icon: Globe,
    accent: 'text-violet-300 bg-violet-400/15 ring-violet-300/20',
    delayMs: 660,
  },
];

/** Check once whether the user prefers reduced motion. */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const RoleCard = ({ card }) => {
  const Icon = card.icon;
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    const normX = (xPct - 50) / 50;
    const normY = (yPct - 50) / 50;

    setPointer({ x: xPct, y: yPct, active: true });
    setBtnOffset({ x: normX * 4, y: normY * 2.5 });
  };

  const handleMouseLeave = () => {
    setPointer((prev) => ({ ...prev, active: false }));
    setBtnOffset({ x: 0, y: 0 });
  };

  return (
    <Link
      to={card.to}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ animationDelay: `${card.delayMs}ms` }}
      className={`animate-portal-reveal group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/75 bg-white/95 p-7 sm:p-8 shadow-[0_22px_50px_-14px_rgba(2,6,23,0.5)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_65px_-12px_rgba(2,6,23,0.65)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${card.theme.borderHover}`}
    >
      {/* Top accent bar */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${card.theme.topBar} opacity-90 transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* Subtle cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pointer.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${pointer.x}% ${pointer.y}%, ${card.theme.spotlight}, transparent 65%)`,
        }}
      />

      <div className="relative z-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div
            className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl ring-1 transition-all duration-300 group-hover:scale-105 group-hover:-rotate-2 ${card.theme.iconWrap}`}
          >
            <Icon className="h-8 w-8" />
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${card.theme.badge}`}
          >
            {card.badge}
          </span>
        </div>

        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {card.title}
        </h2>
        <p className="mt-2.5 text-sm leading-6 text-slate-600">
          {card.description}
        </p>

        <ul className="mt-6 space-y-2.5 border-t border-slate-200/80 pt-5 text-sm text-slate-700">
          {card.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <CheckCircle2 className={`h-4 w-4 shrink-0 ${card.theme.check}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 mt-8">
        <span
          style={{
            transform: `translate3d(${btnOffset.x}px, ${btnOffset.y}px, 0)`,
          }}
          className={`flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-sm font-semibold transition-all duration-200 group-hover:scale-[1.015] group-active:scale-[0.98] ${card.theme.button}`}
        >
          <span>{card.cta}</span>
          <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
};

const PortalModal = ({ modalType, onClose }) => {
  useEffect(() => {
    if (!modalType) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalType, onClose]);

  if (!modalType) return null;

  const isAbout = modalType === 'about';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/20 bg-slate-900/95 p-6 sm:p-8 text-slate-100 shadow-2xl shadow-black/60 backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-300/30">
              {isAbout ? <Info className="h-5 w-5" /> : <HelpCircle className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
                Sardar Patel University
              </p>
              <h3 id="portal-modal-title" className="text-lg font-bold text-white">
                {isAbout ? 'About Alumni Portal' : 'Help Center'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isAbout ? (
          <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
            <p>
              <strong className="text-white">Alumni Connect</strong> is the official digital bridge
              for Sardar Patel University students, graduates, and administrators.
            </p>
            <ul className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Discover verified alumni across industries and connect for mentorship.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Explore exclusive internships, job openings, events, and university notices.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>Review active institutional MOUs and industry partnerships.</span>
              </li>
            </ul>
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
            <p>
              Select your role card on the portal page to sign in with your registered email and
              password.
            </p>
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-start gap-3">
                <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                <div>
                  <p className="font-semibold text-white">New Student or Alumni?</p>
                  <p className="text-slate-300">
                    You can create a student or alumni account before signing in.
                  </p>
                  <Link
                    to="/register"
                    onClick={onClose}
                    className="mt-1.5 inline-flex items-center gap-1.5 font-medium text-amber-300 hover:text-amber-200 focus-visible:outline-none focus-visible:underline"
                  >
                    Go to Registration <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <div>
                  <p className="font-semibold text-white">Need Account Verification?</p>
                  <p className="text-slate-300">
                    Contact your university alumni coordinator or sign in through Admin Login if you
                    manage portal accounts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const [activeModal, setActiveModal] = useState(null);
  const closeModal = useCallback(() => setActiveModal(null), []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* GPU-friendly campus hero backdrop with subtle ambient motion */}
      <div
        aria-hidden="true"
        className="animate-campus-drift pointer-events-none absolute inset-0 bg-cover bg-center opacity-75"
        style={{ backgroundImage: 'url(/login-bg.jpg)' }}
      />

      {/* Multi-stop gradient overlay for strong contrast across mobile and desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/92"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(30,64,175,0.28),_transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="animate-ambient-pulse pointer-events-none absolute -top-28 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Top bar */}
        <header
          style={{ animationDelay: '0ms' }}
          className="animate-portal-reveal flex flex-col gap-4 rounded-3xl border border-white/15 bg-slate-950/50 px-4 py-3.5 shadow-xl shadow-black/25 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div className="flex items-center gap-3.5">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-slate-100 shadow-lg shadow-slate-950/25 ring-1 ring-white/50">
              <Award className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-white sm:text-sm sm:tracking-[0.35em]">
                SARDAR PATEL UNIVERSITY
              </p>
              <p className="mt-0.5 text-[11px] font-medium tracking-wider text-amber-200/85">
                Alumni Connect
              </p>
            </div>
          </div>

          <nav aria-label="Portal information" className="flex flex-wrap items-center gap-2.5 sm:justify-end">
            <button
              type="button"
              onClick={() => setActiveModal('about')}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-slate-100 shadow-lg shadow-black/15 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Info className="h-4 w-4 text-amber-300" />
              About Portal
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('help')}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-slate-100 shadow-lg shadow-black/15 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <HelpCircle className="h-4 w-4 text-sky-300" />
              Help Center
            </button>
          </nav>
        </header>

        {/* Hero section */}
        <main className="mt-10 sm:mt-14">
          <div
            style={{ animationDelay: '70ms' }}
            className="animate-portal-reveal text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-slate-950/50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.35em] text-amber-200 shadow-md backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              WELCOME TO
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-7xl">
              Alumni{' '}
              <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                Portal
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
              Connect with your alumni network and explore opportunities with a modern, interactive login experience.
            </p>
          </div>

          {/* Three primary role cards */}
          <section
            aria-label="Role login options"
            className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3"
          >
            {ROLE_CARDS.map((card) => (
              <RoleCard key={card.id} card={card} />
            ))}
          </section>

          {/* Four feature highlights */}
          <section
            aria-label="Portal highlights"
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {FEATURE_HIGHLIGHTS.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  style={{ animationDelay: `${feature.delayMs}ms` }}
                  className="animate-portal-reveal group rounded-3xl border border-white/15 bg-slate-950/65 p-5 text-white shadow-xl shadow-black/25 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-slate-900/75"
                >
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105 ${feature.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </section>
        </main>

        <footer className="mt-10 text-center text-xs text-slate-300/75">
          Need a student or alumni account?{' '}
          <Link
            to="/register"
            className="font-semibold text-amber-200 underline-offset-4 transition hover:text-amber-100 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
          >
            Register here
          </Link>
        </footer>
      </div>

      <PortalModal modalType={activeModal} onClose={closeModal} />
    </div>
  );
};

export default LoginPage;
