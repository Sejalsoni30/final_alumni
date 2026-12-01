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
  Plus,
  Eye,
  UserCheck,
  ArrowUpRight,
} from 'lucide-react';

const AlumniDashboard = () => {
  const { user, api } = useAuth();
  const { notifications, unreadCount } = useNotifications();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAlumni: 0,
    myPostedJobs: 0,
    totalApplications: 0,
    activeMOUs: 0,
    upcomingEvents: 0,
    recentMessages: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);

      const [studentsRes, alumniRes, myJobsRes, mouRes, eventsRes, messagesRes] =
        await Promise.all([
          api.get('/users?role=student&limit=1'),
          api.get('/users?role=alumni&limit=1'),
          api.get('/jobs/my-posted?limit=100'),
          api.get('/mou?limit=1'),
          api.get('/events?status=upcoming&limit=3'),
          api.get('/messages?type=received&limit=1'),
        ]);

      const postedJobs = myJobsRes.data.jobs || [];
      const totalApplications = postedJobs.reduce(
        (sum, job) => sum + (job.applications?.length || 0),
        0
      );

      setStats({
        totalStudents: studentsRes.data.pagination.total,
        totalAlumni: alumniRes.data.pagination.total,
        myPostedJobs: myJobsRes.data.pagination.total,
        totalApplications,
        activeMOUs: mouRes.data.pagination.total,
        upcomingEvents: eventsRes.data.pagination.total,
        recentMessages: messagesRes.data.pagination.total,
      });

      setMyJobs(postedJobs.slice(0, 3));
      setUpcomingEvents(eventsRes.data.events);
      setRecentActivities(notifications.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [api, notifications]);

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
      label: 'Students',
      value: stats.totalStudents,
      to: '/alumni',
      icon: Users,
      iconClass:
        'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-900/30 dark:text-blue-300',
    },
    {
      label: 'My Jobs',
      value: stats.myPostedJobs,
      to: '/jobs/my-posted',
      icon: Briefcase,
      iconClass:
        'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/30 dark:text-emerald-300',
    },
    {
      label: 'Applications',
      value: stats.totalApplications,
      to: '/jobs/my-posted',
      icon: UserCheck,
      iconClass:
        'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white dark:bg-purple-900/30 dark:text-purple-300',
    },
    {
      label: 'Messages',
      value: stats.recentMessages,
      to: '/messages',
      icon: MessageSquare,
      badge: unreadCount,
      iconClass:
        'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white dark:bg-rose-900/30 dark:text-rose-300',
    },
  ];

  const quickActions = [
    { label: 'Student Directory', to: '/alumni', icon: Users },
    { label: 'Connection Requests', to: '/connections', icon: UserCheck },
    { label: 'Post New Job', to: '/jobs/post', icon: Plus },
    { label: 'My Job Posts', to: '/jobs/my-posted', icon: Briefcase },
    { label: 'View MOUs', to: '/mou', icon: FileText },
    { label: 'Events', to: '/events', icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-soft-lg">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-56 h-56 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-100">
              Sardar Patel University · Alumni Mentor Workspace
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name}!
            </h1>
            <p className="mt-1 text-emerald-100/90 text-sm sm:text-base">
              Mentor students, post career opportunities, and stay connected with campus updates.
            </p>
          </div>
          <Link
            to="/jobs/post"
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/25"
          >
            <Plus className="h-4 w-4" />
            <span>Post a Job</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Profile Completeness Tracker */}
      <ProfileCompletenessCard user={user} />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="card group p-5 hover:-translate-y-0.5">
              <div className="flex items-center">
                <div className={`relative p-3 rounded-xl transition-colors duration-300 shadow-sm ${item.iconClass}`}>
                  <Icon className="w-5 h-5" />
                  {item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-error-500 border-2 border-white dark:border-slate-800 rounded-full" />
                  )}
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
                    className="flex items-center p-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl hover:border-emerald-200 dark:hover:border-emerald-800 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 group"
                  >
                    <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm mr-3">
                      <Icon className="w-4 h-4 text-slate-500 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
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

        {/* My Posted Jobs */}
        <div className="lg:col-span-2">
          <div className="card h-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Recent Job Posts</h2>
              <Link
                to="/jobs/my-posted"
                className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {myJobs.length > 0 ? (
                myJobs.map((job) => (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className="block rounded-xl border border-slate-200/70 dark:border-slate-700/70 border-l-4 border-l-emerald-500 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                          {job.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{job.company}</p>
                        <div className="flex flex-wrap items-center mt-2 gap-4 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5" />
                            {job.type}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            {job.views} views
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5" />
                            {job.applications.length} applications
                          </span>
                        </div>
                      </div>
                      <span className={`badge shrink-0 ${job.isActive ? 'badge-success' : 'badge-secondary'}`}>
                        {job.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8">
                  <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                  <p className="text-slate-500 dark:text-slate-400 mb-4 text-sm">
                    You haven't posted any jobs yet
                  </p>
                  <Link to="/jobs/post" className="btn btn-primary inline-flex items-center">
                    <Plus className="w-4 h-4 mr-2" />
                    Post Your First Job
                  </Link>
                </div>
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

export default AlumniDashboard;
