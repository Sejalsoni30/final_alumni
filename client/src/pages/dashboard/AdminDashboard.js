import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { RecentNotificationsCard } from '../../components/DashboardFeedCards';
import {
  Users,
  Briefcase,
  FileText,
  Calendar,
  BookOpen,
  UserCheck,
  Shield,
  AlertTriangle,
  BarChart3,
  Activity,
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, api } = useAuth();
  const { notifications } = useNotifications();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalAlumni: 0,
    totalAdmins: 0,
    totalJobs: 0,
    totalMOUs: 0,
    totalEvents: 0,
    totalNotices: 0,
    recentUsers: 0,
    activeSessions: 0,
    pendingApplications: 0,
    activeStudents: 0,
    activeAlumni: 0,
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [usersRes, jobsRes, mouRes, eventsRes, noticesRes] = await Promise.allSettled([
        api.get('/users/stats'),
        api.get('/jobs?limit=1'),
        api.get('/mou/stats'),
        api.get('/events?limit=1'),
        api.get('/notices/stats'),
      ]);

      if (usersRes.status === 'rejected') {
        console.error('Failed to fetch user stats:', usersRes.reason);
        setError('Failed to load dashboard statistics.');
        return;
      }

      const userStats = usersRes.value.data || {};
      const roleStats = userStats.roleStats || [];

      const totalUsers = userStats.totalUsers || 0;
      const recentUsers = userStats.recentUsers || 0;
      const activeSessions = userStats.activeSessions || 0;
      const studentsCount = roleStats.find((r) => r._id === 'student')?.count || 0;
      const alumniCount = roleStats.find((r) => r._id === 'alumni')?.count || 0;
      const adminsCount = roleStats.find((r) => r._id === 'admin')?.count || 0;

      let pendingApplications = 0;
      try {
        const jobsAll = await api.get('/jobs?limit=100');
        pendingApplications = (jobsAll.data.jobs || []).reduce(
          (sum, job) => sum + (job.applications || []).filter((a) => a.status === 'pending').length,
          0
        );
      } catch (e) {
        console.warn('Failed to fetch jobs for pending applications', e);
      }

      setStats({
        totalUsers,
        totalStudents: studentsCount,
        totalAlumni: alumniCount,
        totalAdmins: adminsCount,
        totalJobs: jobsRes.status === 'fulfilled' ? jobsRes.value.data.pagination?.total || 0 : 0,
        totalMOUs: mouRes.status === 'fulfilled' ? mouRes.value.data.totalMOUs || 0 : 0,
        totalEvents: eventsRes.status === 'fulfilled' ? eventsRes.value.data.pagination?.total || 0 : 0,
        totalNotices: noticesRes.status === 'fulfilled' ? noticesRes.value.data.totalNotices || 0 : 0,
        recentUsers,
        activeSessions,
        pendingApplications,
        activeStudents: userStats.recentRoleCounts?.student || 0,
        activeAlumni: userStats.recentRoleCounts?.alumni || 0,
      });

      setRecentActivities(notifications.slice(0, 5));
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, [api, notifications]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <AlertTriangle className="w-14 h-14 text-error-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Failed to load dashboard
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
        <button type="button" onClick={fetchDashboardData} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      to: '/admin/users',
      icon: Users,
      iconClass: 'bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-300',
    },
    {
      label: 'Total Jobs',
      value: stats.totalJobs,
      to: '/admin/jobs',
      icon: Briefcase,
      iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
    },
    {
      label: 'Total MOUs',
      value: stats.totalMOUs,
      to: '/admin/mou',
      icon: FileText,
      iconClass: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300',
    },
    {
      label: 'Events & Notices',
      value: stats.totalEvents + stats.totalNotices,
      to: '/admin/events',
      icon: Calendar,
      iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
    },
  ];

  const adminActions = [
    { label: 'Manage Users', to: '/admin/users', icon: Users },
    { label: 'Manage Jobs', to: '/admin/jobs', icon: Briefcase },
    { label: 'Manage MOUs', to: '/admin/mou', icon: FileText },
    { label: 'Manage Events', to: '/admin/events', icon: Calendar },
    { label: 'Manage Notices', to: '/admin/notices', icon: BookOpen },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Login Activity', to: '/admin/logins', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-soft-lg">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
              Sardar Patel University · Admin Control Center
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Administrator'}
            </h1>
            <p className="mt-1 text-indigo-100/90 text-sm sm:text-base">
              Oversee users, job postings, MOUs, campus events, notices, and security activity.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-[11px] uppercase tracking-wider text-indigo-100">New (30d)</p>
              <p className="mt-1 text-xl font-bold text-white">{stats.recentUsers}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-[11px] uppercase tracking-wider text-indigo-100">Sessions</p>
              <p className="mt-1 text-xl font-bold text-white">{stats.activeSessions}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-[11px] uppercase tracking-wider text-indigo-100">Pending Apps</p>
              <p className="mt-1 text-xl font-bold text-white">{stats.pendingApplications}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="card group p-5 hover:-translate-y-0.5">
              <div className="flex items-center">
                <div className={`p-3 rounded-xl transition-colors duration-300 shadow-sm ${item.iconClass}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {item.value}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Distribution & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">User Distribution</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 bg-blue-50 dark:bg-blue-950/40 rounded-xl">
              <div className="flex items-center">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3" />
                <div>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">Students</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {stats.activeStudents} active in last 30d
                  </span>
                </div>
              </div>
              <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{stats.totalStudents}</span>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl">
              <div className="flex items-center">
                <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-3" />
                <div>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">Alumni</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {stats.activeAlumni} active in last 30d
                  </span>
                </div>
              </div>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{stats.totalAlumni}</span>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-purple-50 dark:bg-purple-950/40 rounded-xl">
              <div className="flex items-center">
                <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400 mr-3" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Admins</span>
              </div>
              <span className="text-lg font-bold text-purple-600 dark:text-purple-400">{stats.totalAdmins}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Admin Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {adminActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.to}
                  className="flex items-center p-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl hover:border-primary-300 dark:hover:border-primary-700 hover:-translate-y-0.5 transition-all group"
                >
                  <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm mr-3">
                    <Icon className="w-4 h-4 text-slate-500 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
                  </div>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {action.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <RecentNotificationsCard notifications={recentActivities} />
    </div>
  );
};

export default AdminDashboard;
