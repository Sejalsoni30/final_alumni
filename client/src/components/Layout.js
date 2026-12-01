import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import {
  Home,
  Users,
  Briefcase,
  FileText,
  Calendar,
  Bell,
  MessageSquare,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  BookOpen,
  BarChart3,
  UserCheck,
  Search,
  Activity,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import CommandPalette from './CommandPalette';
import { Avatar, Badge } from './ui';

const AppLogo = ({ isCollapsed }) => (
  <Link
    to="/dashboard"
    className="flex items-center gap-2.5 min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
  >
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold tracking-tight">
      AC
    </div>
    {!isCollapsed && (
      <div className="min-w-0">
        <span className="block truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Alumni Connect
        </span>
        <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">
          Sardar Patel University
        </span>
      </div>
    )}
  </Link>
);

const Layout = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!profileDropdownOpen) return undefined;
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setProfileDropdownOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [profileDropdownOpen]);

  const getNavigationSections = () => {
    const workspace = [
      { name: 'Dashboard', href: '/dashboard', icon: Home, current: location.pathname === '/dashboard' },
      { name: 'Messages', href: '/messages', icon: MessageSquare, current: location.pathname.startsWith('/messages') },
      {
        name: 'Notifications',
        href: '/notifications',
        icon: Bell,
        current: location.pathname === '/notifications',
        badge: unreadCount > 0 ? unreadCount : null,
      },
    ];

    const roleItems = [];

    if (user?.role === 'student') {
      roleItems.push(
        { name: 'Alumni Directory', href: '/alumni', icon: Users, current: location.pathname === '/alumni' },
        { name: 'Jobs', href: '/jobs', icon: Briefcase, current: location.pathname.startsWith('/jobs') },
        { name: 'MOUs', href: '/mou', icon: FileText, current: location.pathname.startsWith('/mou') },
        { name: 'Events', href: '/events', icon: Calendar, current: location.pathname.startsWith('/events') },
        { name: 'Notices', href: '/notices', icon: BookOpen, current: location.pathname.startsWith('/notices') }
      );
    }

    if (user?.role === 'alumni') {
      roleItems.push(
        { name: 'Directory', href: '/alumni', icon: Users, current: location.pathname === '/alumni' },
        { name: 'Requests', href: '/connections', icon: UserCheck, current: location.pathname === '/connections' },
        {
          name: 'Jobs',
          href: '/jobs',
          icon: Briefcase,
          current: location.pathname === '/jobs' || (location.pathname.startsWith('/jobs/') && location.pathname !== '/jobs/post'),
        },
        { name: 'Post Job', href: '/jobs/post', icon: Briefcase, current: location.pathname === '/jobs/post' },
        { name: 'MOUs', href: '/mou', icon: FileText, current: location.pathname.startsWith('/mou') },
        { name: 'Events', href: '/events', icon: Calendar, current: location.pathname.startsWith('/events') },
        { name: 'Notices', href: '/notices', icon: BookOpen, current: location.pathname.startsWith('/notices') }
      );
    }

    if (user?.role === 'admin') {
      roleItems.push(
        { name: 'Users', href: '/admin/users', icon: Users, current: location.pathname === '/admin/users' },
        { name: 'Jobs', href: '/admin/jobs', icon: Briefcase, current: location.pathname === '/admin/jobs' },
        { name: 'MOUs', href: '/admin/mou', icon: FileText, current: location.pathname === '/admin/mou' },
        { name: 'Events', href: '/admin/events', icon: Calendar, current: location.pathname === '/admin/events' },
        { name: 'Notices', href: '/admin/notices', icon: BookOpen, current: location.pathname === '/admin/notices' },
        { name: 'Analytics', href: '/admin/analytics', icon: BarChart3, current: location.pathname === '/admin/analytics' },
        { name: 'Login Activity', href: '/admin/logins', icon: Activity, current: location.pathname === '/admin/logins' }
      );
    }

    const account = [
      { name: 'Profile', href: '/profile', icon: User, current: location.pathname === '/profile' },
      { name: 'Settings', href: '/settings', icon: Settings, current: location.pathname === '/settings' },
    ];

    return [
      { label: 'Workspace', items: workspace },
      { label: user?.role === 'admin' ? 'Administration' : 'Network & Campus', items: roleItems },
      { label: 'Account', items: account },
    ];
  };

  const sections = getNavigationSections();
  const navigationItems = sections.flatMap((s) => s.items);
  const currentTitle = navigationItems.find((item) => item.current)?.name || 'Dashboard';

  return (
    <div className="flex min-h-screen bg-canvas text-ink overflow-x-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Slim Sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-all duration-200 ease-out lg:static lg:h-screen lg:sticky top-0 lg:flex-shrink-0 ${
          isCollapsed ? 'w-[72px]' : 'w-60'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-4">
          <AppLogo isCollapsed={isCollapsed} />
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} /> : <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />}
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 scrollbar-thin">
          {sections.map((section) => (
            <div key={section.label}>
              {!isCollapsed && (
                <p className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      title={item.name}
                      className={`sidebar-item justify-between ${
                        item.current ? 'sidebar-item-active' : 'sidebar-item-inactive'
                      } ${isCollapsed ? 'justify-center px-2' : ''}`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        {!isCollapsed && <span className="truncate">{item.name}</span>}
                      </span>
                      {!isCollapsed && item.badge && (
                        <span className="ml-2 inline-flex min-w-[1.25rem] items-center justify-center rounded-md bg-primary-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-zinc-200 dark:border-zinc-800 p-3">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between gap-2'}`}>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {user?.name}
                </p>
                <Badge variant="accent" className="mt-1 capitalize text-[10px]">
                  {user?.role}
                </Badge>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-red-400"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <h1 className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {currentTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="hidden sm:inline-flex items-center gap-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Search...</span>
                <kbd className="rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Global search"
                className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300"
              >
                <Search className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                <Bell className="h-4 w-4" strokeWidth={1.75} />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary-600 dark:bg-primary-400" />
                )}
              </Link>

              <ThemeToggle />

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Avatar src={user?.profile?.avatar} name={user?.name} size="xs" />
                  <span className="hidden md:block max-w-[120px] truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {user?.name}
                  </span>
                  <ChevronDown className="hidden md:block h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
                </button>

                {profileDropdownOpen && (
                  <div className="animate-fade-subtle absolute right-0 mt-2 w-52 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-1.5 shadow-elevated z-50">
                    <div className="border-b border-zinc-100 dark:border-zinc-800 px-3.5 py-2">
                      <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {user?.name}
                      </p>
                      <p className="truncate text-[11px] capitalize text-zinc-500 dark:text-zinc-400">
                        {user?.role || 'Member'} account
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      <User className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      <Settings className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Settings
                    </Link>
                    <div className="my-1 h-px bg-zinc-100 dark:bg-zinc-800" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-zinc-800"
                    >
                      <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 py-6 sm:py-8">
          <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        navigationItems={navigationItems}
        onLogout={handleLogout}
      />
    </div>
  );
};

export default Layout;
