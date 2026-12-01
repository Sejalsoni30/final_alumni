import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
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
  ChevronDown,
  ArrowUp,
  Compass,
  Layers,
  Copy,
  FileCheck,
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
      iconWrap:
        'bg-blue-50 text-blue-700 ring-blue-200/80 group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-500',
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
      iconWrap:
        'bg-emerald-50 text-emerald-700 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-500',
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
      iconWrap:
        'bg-violet-50 text-violet-700 ring-violet-200/80 group-hover:bg-violet-600 group-hover:text-white group-hover:ring-violet-500',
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

const PORTAL_PILLARS = [
  { label: 'Dedicated Portals', value: '3 Roles', detail: 'Student, Alumni & Admin workspaces' },
  { label: 'Campus Resources', value: 'Jobs & MOUs', detail: 'Curated internships, openings & partnerships' },
  { label: 'Real-Time Alerts', value: 'Events & Notices', detail: 'Instant updates from university coordinators' },
  { label: 'Direct Guidance', value: '1-on-1 Chat', detail: 'Verified student-alumni mentorship messaging' },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create & Complete Profile',
    description:
      'Register as a Student or Alumni, then add your batch year, school, branch, skills, and LinkedIn to stand out.',
    icon: UserPlus,
    accent: 'text-sky-300 bg-sky-400/15 ring-sky-300/25',
  },
  {
    step: '02',
    title: 'Discover Mentors & MOUs',
    description:
      'Search the directory by graduation year or department, bookmark mentors, and explore active university MOUs.',
    icon: Compass,
    accent: 'text-emerald-300 bg-emerald-400/15 ring-emerald-300/25',
  },
  {
    step: '03',
    title: 'Connect & Launch Careers',
    description:
      'Apply to alumni-posted jobs, RSVP to campus seminars and reunions, and message connections directly.',
    icon: Layers,
    accent: 'text-amber-300 bg-amber-400/15 ring-amber-300/25',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Who can register on the Sardar Patel University Alumni Portal?',
    answer:
      'Current students and graduated alumni of Sardar Patel University can create an account from the registration page. Admin accounts are provisioned directly by authorized university staff.',
  },
  {
    question: 'How do students message alumni mentors?',
    answer:
      'Browse the Alumni Directory inside your Student Dashboard, send a connection request to an alumnus, and start messaging directly once they accept your request.',
  },
  {
    question: 'How can alumni post jobs or internship opportunities?',
    answer:
      'Sign in via Alumni Login, open Post Job from the sidebar or dashboard, and publish role details, eligibility, and application deadlines for students and peers.',
  },
  {
    question: 'Where can I view university MOUs, events, and official notices?',
    answer:
      'All authenticated users have access to the MOUs, Events, and Notices sections from the left navigation sidebar or quick search (Ctrl+K).',
  },
];

/** Check once whether the user prefers reduced motion. */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollToSection = (sectionId) => {
  const el = document.getElementById(sectionId);
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
};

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
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${card.theme.topBar} opacity-90 transition-opacity duration-300 group-hover:opacity-100`}
      />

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

  const modalConfig = {
    about: {
      title: 'About Alumni Portal',
      icon: Info,
    },
    help: {
      title: 'Help Center',
      icon: HelpCircle,
    },
    privacy: {
      title: 'Terms & Privacy Policy',
      icon: FileCheck,
    },
  }[modalType] || { title: 'Portal Info', icon: Info };

  const ModalIcon = modalConfig.icon;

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
              <ModalIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
                Sardar Patel University
              </p>
              <h3 id="portal-modal-title" className="text-lg font-bold text-white">
                {modalConfig.title}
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

        {modalType === 'about' && (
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
        )}

        {modalType === 'help' && (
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
                    Create a student or alumni account before signing in.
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

        {modalType === 'privacy' && (
          <div className="mt-5 space-y-3 text-sm leading-6 text-slate-300">
            <p>
              Your profile details, academic records, and direct messages are accessible only to
              authenticated members of the Sardar Patel University Alumni Portal.
            </p>
            <p>
              Members agree to uphold respectful academic and professional conduct when posting job
              openings, responding to mentorship requests, or collaborating on MOUs.
            </p>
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
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const closeModal = useCallback(() => setActiveModal(null), []);

  const handleCopySupportEmail = async () => {
    const email = 'alumni@spu.edu.in';
    try {
      await navigator.clipboard.writeText(email);
      toast.success(`Copied ${email} to clipboard`);
    } catch {
      toast.success(`Coordinator email: ${email}`);
    }
  };

  return (
    <div id="top" className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* GPU-friendly campus hero backdrop */}
      <div
        aria-hidden="true"
        className="animate-campus-drift pointer-events-none fixed inset-0 bg-cover bg-center opacity-70"
        style={{ backgroundImage: 'url(/login-bg.jpg)' }}
      />

      {/* Multi-stop atmospheric overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/65 to-slate-950/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(30,64,175,0.28),_transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="animate-ambient-pulse pointer-events-none fixed -top-28 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Top bar */}
        <header
          style={{ animationDelay: '0ms' }}
          className="animate-portal-reveal flex flex-col gap-4 rounded-3xl border border-white/15 bg-slate-950/55 px-4 py-3.5 shadow-xl shadow-black/25 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between sm:px-6"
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

          <nav aria-label="Primary landing navigation" className="flex flex-wrap items-center gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => scrollToSection('roles')}
              className="hidden md:inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Portals
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hidden md:inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hidden md:inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              FAQ
            </button>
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
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('roles')}
                className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-400/20 transition hover:-translate-y-0.5 hover:bg-amber-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <span>Choose Your Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/50 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-white/45 hover:bg-slate-900/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <UserPlus className="h-4 w-4 text-amber-300" />
                <span>New Member Registration</span>
              </Link>
            </div>
          </div>

          {/* Three primary role cards */}
          <section
            id="roles"
            aria-label="Role login options"
            className="mt-10 scroll-mt-8 grid gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3"
          >
            {ROLE_CARDS.map((card) => (
              <RoleCard key={card.id} card={card} />
            ))}
          </section>

          {/* Four feature highlights */}
          <section
            id="features"
            aria-label="Portal highlights"
            className="mt-10 scroll-mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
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

          {/* University Pillars Band */}
          <section
            id="pillars"
            aria-label="Portal overview"
            className="mt-14 scroll-mt-8 rounded-[32px] border border-white/15 bg-slate-950/60 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
          >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PORTAL_PILLARS.map((pillar) => (
                <div
                  key={pillar.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-white/25 hover:bg-white/[0.07]"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
                    {pillar.label}
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                    {pillar.value}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* How It Works Section */}
          <section id="how-it-works" aria-label="How the portal works" className="mt-14 scroll-mt-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-300">
                Simple Onboarding
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                How Alumni Connect Works
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
                Get started in minutes and unlock mentorship, jobs, university MOUs, and campus events.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-3xl border border-white/15 bg-slate-950/65 p-6 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-white/30"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${item.accent}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-2xl font-black tracking-tight text-white/20">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Interactive FAQ Section */}
          <section id="faq" aria-label="Frequently asked questions" className="mt-14 scroll-mt-8">
            <div className="mx-auto max-w-3xl rounded-[32px] border border-white/15 bg-slate-950/70 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
              <div className="text-center mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-300">
                  Quick Answers
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={faq.question}
                      className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition hover:border-white/25"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-amber-300 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-white/10 px-5 py-3.5 text-sm leading-6 text-slate-300">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        {/* Functioning Interactive Footer */}
        <footer className="mt-16 rounded-[32px] border border-white/15 bg-slate-950/80 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand & CTA */}
            <div>
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow">
                  <Award className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-white">
                    Sardar Patel University
                  </p>
                  <p className="text-xs text-amber-200/85">Alumni Connect</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-300">
                Connecting students, alumni mentors, and university leadership in one unified
                career and partnership network.
              </p>
              <Link
                to="/register"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <span>Join Alumni Network</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Portals Column */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Portals
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>
                  <Link
                    to="/login/student"
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Student Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login/alumni"
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Alumni Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login/admin"
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Admin Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Register Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Explore Page Column */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Explore
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('roles')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Role Portals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('features')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Portal Highlights
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('how-it-works')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('faq')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    FAQ
                  </button>
                </li>
              </ul>
            </div>

            {/* Support & Policies Column */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Support & Info
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('about')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    About Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('help')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Help Center
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('privacy')}
                    className="transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    Terms & Privacy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleCopySupportEmail}
                    className="inline-flex items-center gap-1.5 transition hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>alumni@spu.edu.in</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} Sardar Patel University — Alumni Connect. All rights reserved.</p>
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-medium text-slate-200 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </footer>
      </div>

      <PortalModal modalType={activeModal} onClose={closeModal} />
    </div>
  );
};

export default LoginPage;
