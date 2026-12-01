import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import ProfileCompletenessCard from '../../components/ProfileCompletenessCard';
import {
  RecentNotificationsCard,
  UpcomingEventsCard,
} from '../../components/DashboardFeedCards';
import {
  Users,
  Briefcase,
  FileText,
  Calendar,
  MessageSquare,
  Clock,
  ArrowUpRight,
  UserCheck,
} from 'lucide-react';

const StudentDashboard = () => {
  const { user, api } = useAuth();
  const { notifications, unreadCount } = useNotifications();
  const [stats, setStats] = useState({
    totalAlumni: 0,
    activeJobs: 0,
    activeMOUs: 0,
    upcomingEvents: 0,
    recentMessages: 0,
  });
  const [myAlumniCount, setMyAlumniCount] = useState(0);
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);

      const [alumniRes, jobsRes, mouRes, eventsRes, messagesRes, connectionsRes] =
        await Promise.all([
          api.get('/users?role=alumni&limit=1'),
          api.get('/jobs?limit=3'),
          api.get('/mou?limit=1'),
          api.get('/events?status=upcoming&limit=3'),
          api.get('/messages?type=received&limit=1'),
          user?.role === 'student'
            ? api.get('/users/connections')
            : Promise.resolve({ data: { connections: [] } }),
        ]);

      setStats({
        totalAlumni: alumniRes.data.pagination.total,
        activeJobs: jobsRes.data.pagination.total,
        activeMOUs: mouRes.data.pagination.total,
        upcomingEvents: eventsRes.data.pagination.total,
        recentMessages: messagesRes.data.pagination.total,
      });

      const connections = connectionsRes?.data?.connections || [];
      setMyAlumniCount(
        connections.filter((c) => c.status === 'accepted' && c.user.role === 'alumni').length
      );

      setUpcomingEvents(eventsRes.data.events);
      setFeaturedJobs(jobsRes.data.jobs.slice(0, 3));
      setRecentActivities(notifications.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [api, notifications, user?.role]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Alumni Network',
      value: stats.totalAlumni,
      to: '/alumni',
      icon: Users,
      iconClass:
        'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-900/30 dark:text-blue-300',
    },
    {
      label: 'My Mentors',
      value: myAlumniCount,
      to: '/alumni',
      icon: UserCheck,
      iconClass:
        'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/30 dark:text-emerald-300',
    },
    {
      label: 'Active Jobs',
      value: stats.activeJobs,
      to: '/jobs',
      icon: Briefcase,
      iconClass:
        'bg-green-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/30 dark:text-emerald-300',
    },
    {
      label: 'MOUs',
      value: stats.activeMOUs,
      to: '/mou',
      icon: FileText,
      iconClass:
        'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white dark:bg-purple-900/30 dark:text-purple-300',
    },
    {
      label: 'Events',
      value: stats.upcomingEvents,
      to: '/events',
      icon: Calendar,
      iconClass:
        'bg-orange-50 text-orange-500 group-hover:bg-orange-500 group-hover:text-white dark:bg-orange-900/30 dark:text-orange-300',
    },
  ];

  const quickActions = [
    { label: 'Browse Alumni', to: '/alumni', icon: Users, hover: 'hover:border-blue-200 dark:hover:border-blue-800' },
    { label: 'Find Jobs', to: '/jobs', icon: Briefcase, hover: 'hover:border-emerald-200 dark:hover:border-emerald-800' },
    { label: 'View MOUs', to: '/mou', icon: FileText, hover: 'hover:border-purple-200 dark:hover:border-purple-800' },
    { label: 'Upcoming Events', to: '/events', icon: Calendar, hover: 'hover:border-orange-200 dark:hover:border-orange-800' },
    { label: 'Messages', to: '/messages', icon: MessageSquare, badge: unreadCount, hover: 'hover:border-rose-200 dark:hover:border-rose-800' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-indigo-600 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-soft-lg">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-56 h-56 bg-sky-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
              Sardar Patel University · Student Workspace
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name}!
            </h1>
            <p className="mt-1 text-primary-100/90 text-sm sm:text-base">
              Explore alumni mentors, active job openings, MOUs, and upcoming campus events.
            </p>
          </div>
          <Link
            to="/alumni"
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/25"
          >
            <span>Explore Alumni</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Profile Completeness Tracker */}
      <ProfileCompletenessCard user={user} />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="card group p-5 hover:-translate-y-0.5">
              <div className="flex items-center">
                <div className={`p-3 rounded-xl transition-colors duration-300 shadow-sm ${item.iconClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="ml-3.5">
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="card h-full">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="space-y-2.5">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    to={action.to}
                    className={`flex items-center p-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 group ${action.hover}`}
                  >
                    <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm mr-3">
                      <Icon className="w-4 h-4 text-slate-500 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {action.label}
                    </span>
                    {action.badge > 0 && (
                      <span className="ml-auto bg-error-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {action.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Featured Jobs */}
        <div className="lg:col-span-2">
          <div className="card h-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Featured Jobs</h2>
              <Link
                to="/jobs"
                className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {featuredJobs.length > 0 ? (
                featuredJobs.map((job) => (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className="block rounded-xl border border-slate-200/70 dark:border-slate-700/70 border-l-4 border-l-emerald-500 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white hover:text-primary-600">
                          {job.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{job.company}</p>
                      </div>
                      <span className="badge badge-success capitalize shrink-0">{job.type}</span>
                    </div>
                    <div className="flex items-center mt-2 space-x-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8 text-sm">
                  No featured jobs available
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentNotificationsCard notifications={recentActivities} />
        <UpcomingEventsCard events={upcomingEvents} />
      </div>
    </div>
  );
};

export default StudentDashboard;
