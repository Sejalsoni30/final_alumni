import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, resolveAssetUrl } from '../contexts/AuthContext';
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
  Award,
  Activity,
  ChevronDown,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import CommandPalette from './CommandPalette';

const AppLogo = ({ isCollapsed }) => (
  <Link to="/dashboard" className="flex items-center min-w-0 group">
    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-600 via-indigo-600 to-sky-500 flex items-center justify-center shadow-md shadow-primary-600/20 flex-shrink-0 transition-transform duration-200 group-hover:scale-105">
      <Award className="w-5 h-5 text-white" />
    </div>
    {!isCollapsed && (
      <div className="ml-3 min-w-0">
        <span className="block truncate text-base font-bold tracking-tight text-slate-900 dark:text-white">
          Alumni Connect
        </span>
        <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          SPU Portal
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

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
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

  // Close profile dropdown on outside click or Escape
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
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: Home,
        current: location.pathname === '/dashboard',
      },
      {
        name: 'Messages',
        href: '/messages',
        icon: MessageSquare,
        current: location.pathname.startsWith('/messages'),
      },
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
        {
          name: 'Alumni Directory',
          href: '/alumni',
          icon: Users,
          current: location.pathname === '/alumni',
        },
        {
          name: 'Jobs',
          href: '/jobs',
          icon: Briefcase,
          current: location.pathname.startsWith('/jobs'),
        },
        {
          name: 'MOUs',
          href: '/mou',
          icon: FileText,
          current: location.pathname.startsWith('/mou'),
        },
        {
          name: 'Events',
          href: '/events',
          icon: Calendar,
          current: location.pathname.startsWith('/events'),
        },
        {
          name: 'Notices',
          href: '/notices',
          icon: BookOpen,
          current: location.pathname.startsWith('/notices'),
        }
      );
    }

    if (user?.role === 'alumni') {
      roleItems.push(
        {
          name: 'Student Directory',
          href: '/alumni',
          icon: Users,
          current: location.pathname === '/alumni',
        },
        {
          name: 'Connection Requests',
          href: '/connections',
          icon: UserCheck,
          current: location.pathname === '/connections',
        },
        {
          name: 'Jobs',
          href: '/jobs',
          icon: Briefcase,
          current: location.pathname === '/jobs' || (location.pathname.startsWith('/jobs/') && location.pathname !== '/jobs/post'),
        },
        {
          name: 'Post Job',
          href: '/jobs/post',
          icon: Briefcase,
          current: location.pathname === '/jobs/post',
        },
        {
          name: 'MOUs',
          href: '/mou',
          icon: FileText,
          current: location.pathname.startsWith('/mou'),
        },
        {
          name: 'Events',
          href: '/events',
          icon: Calendar,
          current: location.pathname.startsWith('/events'),
        },
        {
          name: 'Notices',
          href: '/notices',
          icon: BookOpen,
          current: location.pathname.startsWith('/notices'),
        }
      );
    }

    if (user?.role === 'admin') {
      roleItems.push(
        {
          name: 'User Management',
          href: '/admin/users',
          icon: Users,
          current: location.pathname === '/admin/users',
        },
        {
          name: 'Job Management',
          href: '/admin/jobs',
          icon: Briefcase,
          current: location.pathname === '/admin/jobs',
        },
        {
          name: 'MOU Management',
          href: '/admin/mou',
          icon: FileText,
          current: location.pathname === '/admin/mou',
        },
        {
          name: 'Event Management',
          href: '/admin/events',
          icon: Calendar,
          current: location.pathname === '/admin/events',
        },
        {
          name: 'Notice Management',
          href: '/admin/notices',
          icon: BookOpen,
          current: location.pathname === '/admin/notices',
        },
        {
          name: 'Analytics',
          href: '/admin/analytics',
          icon: BarChart3,
          current: location.pathname === '/admin/analytics',
        },
        {
          name: 'Login Activity',
          href: '/admin/logins',
          icon: Activity,
          current: location.pathname === '/admin/logins',
        }
      );
    }

    const account = [
      {
        name: 'Profile',
        href: '/profile',
        icon: User,
        current: location.pathname === '/profile',
      },
      {
        name: 'Settings',
        href: '/settings',
        icon: Settings,
        current: location.pathname === '/settings',
      },
    ];

    return [
      { label: 'Workspace', items: workspace },
      { label: user?.role === 'admin' ? 'Administration' : 'Network & Resources', items: roleItems },
      { label: 'Account', items: account },
    ];
  };

  const sections = getNavigationSections();
  const navigationItems = sections.flatMap((s) => s.items);
  const avatarUrl = resolveAssetUrl(user?.profile?.avatar);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 overflow-x-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-soft-lg dark:shadow-none border-r border-slate-200/70 dark:border-slate-800 transform transition-all duration-300 ease-in-out lg:static lg:inset-0 lg:shadow-none ${
          isCollapsed ? 'w-20 lg:w-20' : 'w-64 lg:w-64'
        } ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 flex flex-col lg:h-screen lg:sticky top-0 lg:flex-shrink-0`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200/70 dark:border-slate-800">
          <AppLogo isCollapsed={isCollapsed} />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="lg:inline-flex hidden p-1.5 rounded-lg text-slate-400 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-5 overflow-y-auto scrollbar-thin">
          {sections.map((section) => (
            <div key={section.label}>
              {!isCollapsed && (
                <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {section.label}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`sidebar-item flex items-center justify-between group relative ${
                        item.current ? 'sidebar-item-active' : 'sidebar-item-inactive'
                      }`}
                      onClick={() => setSidebarOpen(false)}
                      title={item.name}
                    >
                      <div className="flex items-center truncate">
                        <Icon
                          className={`w-5 h-5 mr-2 lg:mr-3 flex-shrink-0 transition-transform group-hover:scale-110 ${
                            isCollapsed ? 'scale-110 mr-0' : ''
                          }`}
                        />
                        <span
                          className={`truncate transition-opacity duration-200 ${
                            isCollapsed ? 'opacity-0 w-0 lg:hidden' : 'block'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                      {item.badge && (
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-error-500 rounded-full min-w-[1.25rem] h-5 flex-shrink-0 ml-2">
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

        {/* User info */}
        <div className="px-4 py-3.5 border-t border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center justify-between gap-2">
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {user?.name}
                </p>
                <span className="inline-flex items-center mt-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                  {user?.role}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-slate-400 dark:text-slate-300 hover:text-error-600 hover:bg-error-50 dark:hover:bg-slate-800 rounded-lg transition-all duration-200"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 relative z-10 overflow-hidden min-h-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800 shadow-sm transition-all duration-300">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 gap-3">
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Page title */}
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 tracking-tight truncate">
                {navigationItems.find((item) => item.current)?.name || 'Dashboard'}
              </h1>
            </div>

            {/* Global Command Search button */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:inline-flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/80 px-3.5 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:border-primary-300 dark:hover:border-primary-700 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Quick search...</span>
              <kbd className="rounded-md bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 border border-slate-200 dark:border-slate-700">
                Ctrl K
              </kbd>
            </button>

            {/* Mobile search icon */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Quick search"
              className="sm:hidden p-2 rounded-full text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Right side items */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative p-2 rounded-full text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:text-slate-300 dark:hover:text-primary-400 dark:hover:bg-slate-800 transition-all duration-200"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error-500 ring-2 ring-white dark:ring-slate-900 rounded-full" />
                )}
              </Link>

              <ThemeToggle />

              {/* Profile dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className="flex items-center space-x-2 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user?.name || 'User avatar'}
                      className="w-8 h-8 rounded-full object-cover shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-tr from-primary-600 to-indigo-500 rounded-full flex items-center justify-center shadow-sm">
                      <span className="text-white text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                  )}
                  <span className="hidden md:block text-sm font-medium text-slate-700 dark:text-slate-200">
                    {user?.name}
                  </span>
                  <ChevronDown className="hidden md:block w-4 h-4 text-slate-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg rounded-2xl shadow-soft-lg border border-slate-200/70 dark:border-slate-700/80 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {user?.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user?.email}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <User className="w-4 h-4 mr-3" />
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      <Settings className="w-4 h-4 mr-3" />
                      Settings
                    </Link>
                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto scrollbar-thin">
          <div className="mx-auto max-w-7xl">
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
