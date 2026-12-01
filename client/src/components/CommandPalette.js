import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  Search,
  X,
  ArrowRight,
  Users,
  Briefcase,
  Moon,
  Sun,
  LogOut,
  CornerDownLeft,
} from 'lucide-react';

/**
 * Minimalist Ctrl+K Command Palette for instant navigation, live search, and theme/session actions.
 */
const CommandPalette = ({ isOpen, onClose, navigationItems, onLogout }) => {
  const { api } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [liveUsers, setLiveUsers] = useState([]);
  const [liveJobs, setLiveJobs] = useState([]);
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setLiveUsers([]);
      setLiveJobs([]);
      setActiveIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 2) {
      setLiveUsers([]);
      setLiveJobs([]);
      setSearching(false);
      return undefined;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const [usersRes, jobsRes] = await Promise.allSettled([
          api.get(`/users?search=${encodeURIComponent(trimmed)}&limit=4`),
          api.get(`/jobs?search=${encodeURIComponent(trimmed)}&limit=4`),
        ]);
        if (cancelled) return;
        setLiveUsers(usersRes.status === 'fulfilled' ? usersRes.value.data?.users || [] : []);
        setLiveJobs(jobsRes.status === 'fulfilled' ? jobsRes.value.data?.jobs || [] : []);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [api, isOpen, query]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedNav = navigationItems
      .filter((item) => !q || item.name.toLowerCase().includes(q))
      .map((item) => ({
        id: `nav-${item.href}`,
        group: 'Pages',
        label: item.name,
        subtitle: item.href,
        icon: item.icon,
        action: () => navigate(item.href),
      }));

    const userEntries = liveUsers.map((person) => ({
      id: `user-${person._id}`,
      group: 'People',
      label: person.name,
      subtitle: `${person.role}${person.profile?.currentCompany ? ` · ${person.profile.currentCompany}` : ''}`,
      icon: Users,
      action: () => navigate(`/messages/conversation/${person._id}`),
    }));

    const jobEntries = liveJobs.map((job) => ({
      id: `job-${job._id}`,
      group: 'Jobs',
      label: job.title,
      subtitle: `${job.company} · ${job.type}`,
      icon: Briefcase,
      action: () => navigate(`/jobs/${job._id}`),
    }));

    const quickActions = [
      {
        id: 'action-theme',
        group: 'Actions',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle appearance theme',
        icon: isDark ? Sun : Moon,
        action: () => toggleTheme(),
      },
      {
        id: 'action-logout',
        group: 'Actions',
        label: 'Sign Out',
        subtitle: 'Log out of your current session',
        icon: LogOut,
        action: () => onLogout(),
      },
    ].filter((a) => !q || a.label.toLowerCase().includes(q));

    return [...matchedNav, ...userEntries, ...jobEntries, ...quickActions];
  }, [isDark, liveJobs, liveUsers, navigate, navigationItems, onLogout, query, toggleTheme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, isOpen, items, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/50 p-4 pt-[12vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={onClose}
    >
      <div
        className="animate-fade-subtle w-full max-w-xl overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, alumni, students, jobs, or actions..."
            className="ml-3 flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
          />
          {searching && <span className="mr-2 text-xs text-zinc-400">Searching...</span>}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close global search"
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5 scrollbar-thin">
          {items.length > 0 ? (
            items.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors duration-150 ${
                    isSelected
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                      : 'text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                        isSelected
                          ? 'border-primary-200 bg-white text-primary-600 dark:border-primary-500/30 dark:bg-zinc-900 dark:text-primary-300'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.label}</p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="ml-2 flex shrink-0 items-center gap-2">
                    <span className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      {item.group}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                  </div>
                </button>
              );
            })
          ) : (
            <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No matching pages, people, or jobs found.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-4 py-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <CornerDownLeft className="h-3 w-3" /> Enter to open · ↑↓ to navigate
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
