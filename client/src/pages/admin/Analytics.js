import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Briefcase,
  Calendar,
  FileText,
  MessageSquare,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Card, ErrorState, SkeletonCard } from '../../components/ui';

const BarMetric = ({ label, count, max }) => {
  const widthPct = max > 0 ? Math.max(4, Math.round((count / max) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
        <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-100">{count}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className="h-full bg-accent-600 dark:bg-accent-500 transition-all duration-300"
          style={{ width: `${widthPct}%` }}
        />
      </div>
    </div>
  );
};

const Analytics = () => {
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    users: { total: 0, students: 0, alumni: 0, admins: 0 },
    jobs: { total: 0, active: 0, applications: 0 },
    mous: { total: 0, active: 0, expired: 0 },
    events: { total: 0, upcoming: 0, past: 0 },
    notices: { total: 0, active: 0, pinned: 0 },
    messages: { total: 0, unread: 0 },
    logins: { total: 0, students: 0, alumni: 0 },
  });

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [userRes, loginRes, jobRes, mouRes, eventRes, noticeRes, messageRes] =
        await Promise.allSettled([
          api.get('/users/stats'),
          api.get('/users/activity/logins?limit=100&days=30'),
          api.get('/jobs/stats'),
          api.get('/mou/stats'),
          api.get('/events/stats'),
          api.get('/notices/stats'),
          api.get('/messages/stats'),
        ]);

      const roleStats =
        userRes.status === 'fulfilled' ? userRes.value.data?.roleStats || [] : [];
      const loginRows =
        loginRes.status === 'fulfilled' ? loginRes.value.data?.logins || [] : [];

      setStats({
        users: {
          total: userRes.status === 'fulfilled' ? userRes.value.data?.totalUsers || 0 : 0,
          students: roleStats.find((r) => r._id === 'student')?.count || 0,
          alumni: roleStats.find((r) => r._id === 'alumni')?.count || 0,
          admins: roleStats.find((r) => r._id === 'admin')?.count || 0,
        },
        logins: {
          total:
            loginRes.status === 'fulfilled'
              ? loginRes.value.data?.pagination?.total || loginRows.length
              : 0,
          students: loginRows.filter((l) => l.role === 'student').length,
          alumni: loginRows.filter((l) => l.role === 'alumni').length,
        },
        jobs: {
          total: jobRes.status === 'fulfilled' ? jobRes.value.data?.totalJobs || 0 : 0,
          active: jobRes.status === 'fulfilled' ? jobRes.value.data?.activeJobs || 0 : 0,
          applications:
            jobRes.status === 'fulfilled' ? jobRes.value.data?.totalApplications || 0 : 0,
        },
        mous: {
          total: mouRes.status === 'fulfilled' ? mouRes.value.data?.totalMOUs || 0 : 0,
          active: mouRes.status === 'fulfilled' ? mouRes.value.data?.activeMOUs || 0 : 0,
          expired: mouRes.status === 'fulfilled' ? mouRes.value.data?.expiredMOUs || 0 : 0,
        },
        events: {
          total: eventRes.status === 'fulfilled' ? eventRes.value.data?.totalEvents || 0 : 0,
          upcoming:
            eventRes.status === 'fulfilled' ? eventRes.value.data?.upcomingEvents || 0 : 0,
          past: eventRes.status === 'fulfilled' ? eventRes.value.data?.pastEvents || 0 : 0,
        },
        notices: {
          total:
            noticeRes.status === 'fulfilled' ? noticeRes.value.data?.totalNotices || 0 : 0,
          active:
            noticeRes.status === 'fulfilled' ? noticeRes.value.data?.activeNotices || 0 : 0,
          pinned:
            noticeRes.status === 'fulfilled' ? noticeRes.value.data?.pinnedNotices || 0 : 0,
        },
        messages: {
          total: messageRes.status === 'fulfilled' ? messageRes.value.data?.total || 0 : 0,
          unread: messageRes.status === 'fulfilled' ? messageRes.value.data?.unread || 0 : 0,
        },
      });
    } catch (err) {
      console.error('Analytics fetch error:', err);
      setError('Unable to load analytics metrics.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAnalytics} />;
  }

  const maxEngagement = Math.max(
    1,
    stats.users.total,
    stats.jobs.applications,
    stats.messages.total,
    stats.logins.total
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Reporting
          </p>
          <h1 className="mt-1 page-title">Portal Analytics</h1>
          <p className="page-description">
            30-day activity, role distribution, job applications, MOUs, and messaging health.
          </p>
        </div>
        <Link to="/admin/login-activity">
          <Button variant="secondary" size="sm" leftIcon={<Activity className="h-3.5 w-3.5" />}>
            Login Audit Log
          </Button>
        </Link>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Users</span>
            <Users className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.users.total}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.users.students} students · {stats.users.alumni} alumni
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Jobs & Applications</span>
            <Briefcase className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.jobs.total}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.jobs.active} active · {stats.jobs.applications} applications
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>MOUs & Events</span>
            <FileText className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.mous.active + stats.events.upcoming}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.mous.active} MOUs · {stats.events.upcoming} upcoming events
          </p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>30-Day Logins</span>
            <Activity className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {stats.logins.total}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.logins.students} student · {stats.logins.alumni} alumni
          </p>
        </Card>
      </div>

      {/* Comparative Bar Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Platform Engagement Volume
          </h2>
          <div className="mt-5 space-y-4">
            <BarMetric label="Registered Members" count={stats.users.total} max={maxEngagement} />
            <BarMetric label="30-Day Login Events" count={stats.logins.total} max={maxEngagement} />
            <BarMetric label="Job Applications" count={stats.jobs.applications} max={maxEngagement} />
            <BarMetric label="Direct Messages" count={stats.messages.total} max={maxEngagement} />
          </div>
        </Card>

        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Content Health Breakdown
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <Calendar className="h-3.5 w-3.5" /> Events
              </div>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {stats.events.total}
              </p>
              <p className="text-[11px] text-zinc-500">
                {stats.events.upcoming} upcoming · {stats.events.past} past
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <BookOpen className="h-3.5 w-3.5" /> Notices
              </div>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {stats.notices.total}
              </p>
              <p className="text-[11px] text-zinc-500">
                {stats.notices.active} active · {stats.notices.pinned} pinned
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <FileText className="h-3.5 w-3.5" /> MOUs
              </div>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {stats.mous.total}
              </p>
              <p className="text-[11px] text-zinc-500">
                {stats.mous.active} active · {stats.mous.expired} expired
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <MessageSquare className="h-3.5 w-3.5" /> Messages
              </div>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {stats.messages.total}
              </p>
              <p className="text-[11px] text-zinc-500">
                {stats.messages.unread} unread
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
