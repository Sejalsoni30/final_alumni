import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  FileText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, Button, Card, ErrorState, SkeletonCard } from '../../components/ui';

/**
 * Minimal horizontal distribution bar helper (pure CSS/SVG, zero heavy chart deps).
 */
const DistributionRow = ({ label, value, total }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
        <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
          {value} ({pct}%)
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className="h-full bg-accent-600 dark:bg-accent-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalAlumni: 0,
    totalAdmins: 0,
    activeJobs: 0,
    totalJobs: 0,
    totalMOUs: 0,
    activeMOUs: 0,
    upcomingEvents: 0,
    totalNotices: 0,
    pendingVerifications: 0,
    recentUsers: 0,
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, usersListRes, jobsRes, mouRes, eventsRes, noticesRes] =
        await Promise.allSettled([
          api.get('/users/stats'),
          api.get('/users?limit=100'),
          api.get('/jobs/stats'),
          api.get('/mou/stats'),
          api.get('/events/stats'),
          api.get('/notices/stats'),
        ]);

      if (usersRes.status === 'rejected') {
        setError('Failed to load administrator statistics.');
        return;
      }

      const uStats = usersRes.value.data || {};
      const roles = uStats.roleStats || [];
      const allUsers =
        usersListRes.status === 'fulfilled' ? usersListRes.value.data?.users || [] : [];
      const pendingVerifications = allUsers.filter(
        (u) => u.role !== 'admin' && !u.profile?.isVerified
      ).length;

      setStats({
        totalUsers: uStats.totalUsers || 0,
        totalStudents: roles.find((r) => r._id === 'student')?.count || 0,
        totalAlumni: roles.find((r) => r._id === 'alumni')?.count || 0,
        totalAdmins: roles.find((r) => r._id === 'admin')?.count || 0,
        recentUsers: uStats.recentUsers || 0,
        pendingVerifications,
        activeJobs:
          jobsRes.status === 'fulfilled' ? jobsRes.value.data?.activeJobs || 0 : 0,
        totalJobs:
          jobsRes.status === 'fulfilled' ? jobsRes.value.data?.totalJobs || 0 : 0,
        totalMOUs:
          mouRes.status === 'fulfilled' ? mouRes.value.data?.totalMOUs || 0 : 0,
        activeMOUs:
          mouRes.status === 'fulfilled' ? mouRes.value.data?.activeMOUs || 0 : 0,
        upcomingEvents:
          eventsRes.status === 'fulfilled' ? eventsRes.value.data?.upcomingEvents || 0 : 0,
        totalNotices:
          noticesRes.status === 'fulfilled' ? noticesRes.value.data?.totalNotices || 0 : 0,
      });
    } catch (err) {
      console.error('Admin dashboard error:', err);
      setError('Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const contentTotal = Math.max(
    1,
    stats.activeJobs + stats.activeMOUs + stats.upcomingEvents + stats.totalNotices
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Administration
          </p>
          <h1 className="mt-1 page-title">Portal Overview</h1>
          <p className="page-description">
            Monitor community growth, member verifications, jobs, MOUs, and campus schedules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/analytics">
            <Button variant="secondary" size="sm" leftIcon={<BarChart3 className="h-3.5 w-3.5" />}>
              Full Analytics
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="primary" size="sm" leftIcon={<Users className="h-3.5 w-3.5" />}>
              Manage Users
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 Overview Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Total Students</span>
            <Users className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.totalStudents}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Across {stats.totalUsers} registered users
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Total Alumni</span>
            <Users className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.totalAlumni}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            +{stats.recentUsers} new this month
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Pending Verifications</span>
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {stats.pendingVerifications}
            </p>
            {stats.pendingVerifications > 0 && <Badge variant="warning">Review</Badge>}
          </div>
          <Link
            to="/admin/users"
            className="mt-1 inline-block text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
          >
            Open verification queue
          </Link>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Active Jobs</span>
            <Briefcase className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.activeJobs}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.totalJobs} total listings
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Active MOUs</span>
            <FileText className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.activeMOUs}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.totalMOUs} total agreements
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Upcoming Events</span>
            <Calendar className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.upcomingEvents}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.totalNotices} published notices
          </p>
        </Card>
      </div>

      {/* Minimal Distribution Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Community Composition
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Breakdown of registered portal members by role.
          </p>
          <div className="mt-5 space-y-4">
            <DistributionRow
              label="Students"
              value={stats.totalStudents}
              total={stats.totalUsers}
            />
            <DistributionRow
              label="Alumni"
              value={stats.totalAlumni}
              total={stats.totalUsers}
            />
            <DistributionRow
              label="Administrators"
              value={stats.totalAdmins}
              total={stats.totalUsers}
            />
          </div>
        </Card>

        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Active Content Footprint
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Distribution of active opportunities, agreements, events, and notices.
          </p>
          <div className="mt-5 space-y-4">
            <DistributionRow
              label="Active Job Postings"
              value={stats.activeJobs}
              total={contentTotal}
            />
            <DistributionRow
              label="Active University MOUs"
              value={stats.activeMOUs}
              total={contentTotal}
            />
            <DistributionRow
              label="Upcoming Events"
              value={stats.upcomingEvents}
              total={contentTotal}
            />
            <DistributionRow
              label="Official Notices"
              value={stats.totalNotices}
              total={contentTotal}
            />
          </div>
        </Card>
      </div>

      {/* Quick Admin Actions */}
      <Card padding="p-6">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Quick Management
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Users', to: '/admin/users', icon: Users },
            { label: 'Jobs', to: '/admin/jobs', icon: Briefcase },
            { label: 'MOUs', to: '/admin/mou', icon: FileText },
            { label: 'Events', to: '/admin/events', icon: Calendar },
            { label: 'Notices', to: '/admin/notices', icon: BookOpen },
            { label: 'Login Audit', to: '/admin/login-activity', icon: Activity },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-start gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition-colors"
              >
                <Icon className="h-4 w-4 text-zinc-500" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
