import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Menu } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { Button, Drawer } from './ui';

const NAV_LINKS = [
  { label: 'Portals', hash: '#portals' },
  { label: 'How It Works', hash: '#how-it-works' },
  { label: 'FAQ', hash: '#faq' },
  { label: 'About Portal', hash: '#about-portal' },
  { label: 'Help Center', hash: '#help-center' },
];

/**
 * Minimalist pre-login layout shell with sticky hairline topbar, mobile drawer,
 * and clean institutional footer.
 */
const AuthShell = ({
  children,
  maxWidthClass = 'max-w-md',
  fullContainer = false,
  backTo = '/login',
  backLabel = 'Back to Portal Home',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (hash) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/login') {
      navigate(`/login${hash}`);
      return;
    }
    const target = document.getElementById(hash.replace('#', ''));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111111] dark:bg-[#0A0A0B] dark:text-[#F4F4F5] transition-colors duration-200">
      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA]/90 dark:bg-[#0A0A0B]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/login"
            className="flex items-center gap-2.5 text-zinc-900 dark:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-600 rounded-md"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900 dark:bg-zinc-100 text-xs font-semibold tracking-tight text-white dark:text-zinc-900">
              SP
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight">Alumni Connect</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Sardar Patel University
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleNavClick(item.hash)}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login/student">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <Drawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Alumni Connect"
        description="Sardar Patel University"
        side="right"
      >
        <div className="flex flex-col gap-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleNavClick(item.hash)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-6 border-t border-zinc-200 dark:border-zinc-800 pt-5 space-y-2.5">
          <Link to="/login/student" onClick={() => setMobileMenuOpen(false)} className="block">
            <Button variant="secondary" fullWidth>
              Student Login
            </Button>
          </Link>
          <Link to="/login/alumni" onClick={() => setMobileMenuOpen(false)} className="block">
            <Button variant="secondary" fullWidth>
              Alumni Login
            </Button>
          </Link>
          <Link to="/login/admin" onClick={() => setMobileMenuOpen(false)} className="block">
            <Button variant="secondary" fullWidth>
              Admin Login
            </Button>
          </Link>
          <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block pt-1">
            <Button variant="primary" fullWidth>
              Register New Account
            </Button>
          </Link>
        </div>
      </Drawer>

      {/* Main content */}
      <main className="flex-1">
        {fullContainer ? (
          children
        ) : (
          <div className="mx-auto w-full max-w-container px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            {backTo && (
              <div className="mx-auto mb-5 w-full" style={{ maxWidth: '100%' }}>
                <div className={`mx-auto ${maxWidthClass}`}>
                  <Link
                    to={backTo}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {backLabel}
                  </Link>
                </div>
              </div>
            )}
            <div className={`mx-auto w-full ${maxWidthClass}`}>{children}</div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/60">
        <div className="mx-auto flex max-w-container flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Sardar Patel University · Alumni Connect
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Vallabh Vidyanagar, Gujarat · Mentorship, Careers & Institutional Partnerships
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => handleNavClick('#portals')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              Portals
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('#faq')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              FAQ
            </button>
            <Link to="/register" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Register
            </Link>
            <span>© {new Date().getFullYear()} SPU Alumni Portal</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthShell;
