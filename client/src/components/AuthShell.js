import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ArrowLeft } from 'lucide-react';

const ROLE_LINKS = [
  { id: 'student', label: 'Student', to: '/login/student' },
  { id: 'alumni', label: 'Alumni', to: '/login/alumni' },
  { id: 'admin', label: 'Admin', to: '/login/admin' },
];

/**
 * Shared atmospheric campus shell for authentication and error pages.
 */
const AuthShell = ({
  children,
  activeRole,
  maxWidthClass = 'max-w-lg',
  backTo = '/login',
  backLabel = 'Back to login options',
}) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div
        aria-hidden="true"
        className="animate-campus-drift pointer-events-none absolute inset-0 bg-cover bg-center opacity-65"
        style={{ backgroundImage: 'url(/login-bg.jpg)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/70 to-slate-950/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.22),_transparent_65%)]"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <header className="animate-portal-reveal flex flex-col gap-3 rounded-3xl border border-white/15 bg-slate-950/55 px-4 py-3.5 shadow-xl shadow-black/25 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link
            to="/login"
            className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-md">
              <Award className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-white sm:text-sm">
                SARDAR PATEL UNIVERSITY
              </p>
              <p className="text-[11px] font-medium tracking-wider text-amber-200/85">
                Alumni Connect
              </p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {ROLE_LINKS.map((item) => {
              const isActive = activeRole === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    isActive
                      ? 'bg-amber-300 text-slate-950 shadow-md'
                      : 'border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/register"
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activeRole === 'register'
                  ? 'bg-amber-300 text-slate-950 shadow-md'
                  : 'border border-amber-300/35 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
              }`}
            >
              Register
            </Link>
          </div>
        </header>

        {/* Centered Content */}
        <main className="flex flex-1 flex-col items-center justify-center py-8 sm:py-12">
          <div className={`w-full ${maxWidthClass} animate-portal-reveal`} style={{ animationDelay: '80ms' }}>
            {backTo && (
              <div className="mb-4 text-center sm:text-left">
                <Link
                  to={backTo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/50 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-white/30 hover:bg-slate-900/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {backLabel}
                </Link>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AuthShell;
