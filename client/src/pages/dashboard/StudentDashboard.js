import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  FileText,
  Megaphone,
  UserPlus,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from '../../components/ui';

const STATUS_BADGE = {
  applied: { label: 'Applied', variant: 'neutral' },
  shortlisted: { label: 'Shortlisted', variant: 'accent' },
  selected: { label: 'Selected', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

const computeProfileCompletion = (user) => {
  const fields = [
    user?.profile?.bio,
    user?.profile?.graduationYear,
    user?.profile?.branch,
    user?.profile?.school,
    user?.profile?.skills?.length > 0,
    user?.profile?.linkedin,
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mentors, setMentors] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [mous, setMous] = useState([]);
  const [events, setEvents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [connections, setConnections] = useState([]);
  const [bookmarkedMentors, setBookmarkedMentors] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [alumniRes, jobsRes, mouRes, eventsRes, noticesRes, connRes] =
        await Promise.all([
          workspaceService.fetchUsers({ role: 'alumni', limit: 6 }),
          workspaceService.fetchJobs({ limit: 20 }),
          workspaceService.fetchMOUs({ limit: 4 }),
          workspaceService.fetchEvents({ status: 'upcoming', limit: 4 }),
          workspaceService.fetchNotices({ limit: 4 }),
          workspaceService.fetchConnections().catch(() => []),
        ]);

      setMentors(alumniRes?.users || []);
      setJobs(jobsRes?.jobs || []);
      setMous(mouRes?.mous || []);
      setEvents(eventsRes?.events || []);
      setNotices(noticesRes?.notices || []);
      setConnections(connRes || []);
      setBookmarkedMentors(
        workspaceService.getBookmarkedIds('mentor', user?._id)
      );
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
      setError('Could not load dashboard metrics. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleBookmarkMentor = (mentorId) => {
    const { ids, saved } = workspaceService.toggleBookmark('mentor', user?._id, mentorId);
    setBookmarkedMentors(ids);
    toast.success(saved ? 'Mentor bookmarked' : 'Removed mentor bookmark');
  };

  const handleRequestMentorship = async (mentor) => {
    try {
      await workspaceService.sendConnectionRequest(
        mentor._id,
        `Hi ${mentor.name}, I would value your guidance on my academic and career path.`
      );
      toast.success(`Mentorship request sent to ${mentor.name}`);
      const updated = await workspaceService.fetchConnections().catch(() => []);
      setConnections(updated);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send request');
    }
  };

  const getConnectionForUser = (otherId) =>
    connections.find(
      (c) =>
        String(c.requester?._id || c.requester) === String(otherId) ||
        String(c.recipient?._id || c.recipient) === String(otherId)
    );

  const myApplications = jobs.filter((job) =>
    job.applications?.some(
      (app) => String(app.user?._id || app.user) === String(user?._id)
    )
  );

  const completionPct = computeProfileCompletion(user);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="skeleton h-7 w-64" />
          <div className="skeleton h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Dashboard unavailable" message={error} onRetry={loadDashboard} />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Student Workspace
          </p>
          <h1 className="mt-1 page-title">Welcome back, {user?.name?.split(' ')[0] || 'Student'}</h1>
          <p className="page-description">
            Discover alumni mentors, track job applications, and stay updated with SPU notices.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/alumni">
            <Button variant="secondary" size="sm">
              Browse Mentors
            </Button>
          </Link>
          <Link to="/jobs">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Explore Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Profile Completion Prompt */}
      {completionPct < 100 && (
        <Card padding="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Complete your student profile
                </span>
                <Badge variant="accent">{completionPct}%</Badge>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Add your skills, department, batch year, and LinkedIn so alumni mentors can tailor guidance.
              </p>
              <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full bg-accent-600 dark:bg-accent-500 transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
            <Link to="/profile">
              <Button variant="secondary" size="sm">
                Update Profile
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Mentors Available</span>
            <Users className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {mentors.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {bookmarkedMentors.length} bookmarked
          </p>
        </Card>

        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Active Applications</span>
            <Briefcase className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {myApplications.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {jobs.length} open roles
          </p>
        </Card>

        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Upcoming Events</span>
            <Calendar className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {events.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Seminars & reunions</p>
        </Card>

        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Active MOUs</span>
            <FileText className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {mous.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Industry & academic</p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recommended Mentors */}
        <div className="lg:col-span-7">
          <Card padding="p-6">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Recommended Mentors
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Connect directly for resume feedback, referrals, and career guidance.
                </p>
              </div>
              <Link
                to="/alumni"
                className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
              >
                View all
              </Link>
            </div>

            {mentors.length === 0 ? (
              <div className="pt-4">
                <EmptyState
                  icon={Users}
                  title="No alumni mentors yet"
                  description="Alumni mentors will appear here once they join the portal."
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {mentors.slice(0, 4).map((mentor) => {
                  const conn = getConnectionForUser(mentor._id);
                  const isSaved = bookmarkedMentors.includes(mentor._id);
                  return (
                    <div
                      key={mentor._id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between first:pt-4 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={mentor.profile?.avatar} name={mentor.name} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {mentor.name}
                          </p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {mentor.profile?.jobTitle || 'Alumnus'}
                            {mentor.profile?.currentCompany
                              ? ` · ${mentor.profile.currentCompany}`
                              : ''}
                          </p>
                          {mentor.profile?.graduationYear && (
                            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                              Class of {mentor.profile.graduationYear}
                              {mentor.profile?.branch ? ` · ${mentor.profile.branch}` : ''}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleBookmarkMentor(mentor._id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark mentor'}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                            isSaved
                              ? 'border-accent-500 bg-accent-50 text-accent-600 dark:bg-accent-950/30 dark:text-accent-400'
                              : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                            strokeWidth={1.75}
                          />
                        </button>

                        {conn?.status === 'accepted' ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/messages/conversation/${mentor._id}`)}
                          >
                            Message
                          </Button>
                        ) : conn?.status === 'pending' ? (
                          <Badge variant="warning">Pending</Badge>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />}
                            onClick={() => handleRequestMentorship(mentor)}
                          >
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Active Applications */}
        <div className="lg:col-span-5">
          <Card padding="p-6">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Your Applications
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Live status across submitted roles.
                </p>
              </div>
              <Link
                to="/jobs"
                className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
              >
                Jobs Hub
              </Link>
            </div>

            {myApplications.length === 0 ? (
              <div className="pt-4">
                <EmptyState
                  icon={Briefcase}
                  title="No applications yet"
                  description="Browse jobs and internships posted by alumni to start applying."
                  action={
                    <Link to="/jobs">
                      <Button variant="secondary" size="sm">
                        Browse Opportunities
                      </Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {myApplications.slice(0, 5).map((job) => {
                  const appEntry = job.applications?.find(
                    (a) => String(a.user?._id || a.user) === String(user?._id)
                  );
                  const statusKey = workspaceService.getApplicationStatus(
                    job._id,
                    user?._id,
                    appEntry?.status
                  );
                  const badgeInfo = STATUS_BADGE[statusKey] || STATUS_BADGE.applied;

                  return (
                    <Link
                      key={job._id}
                      to={`/jobs/${job._id}`}
                      className="flex items-center justify-between gap-3 py-3.5 hover:opacity-80 transition-opacity"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {job.title}
                        </p>
                        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {job.company} · {job.location}
                        </p>
                      </div>
                      <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Notices & Upcoming Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Notices */}
        <Card padding="p-6">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-zinc-500" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Official Notices
              </h2>
            </div>
            <Link
              to="/notices"
              className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
            >
              All notices
            </Link>
          </div>
          {notices.length === 0 ? (
            <p className="pt-4 text-sm text-zinc-500 dark:text-zinc-400">No notices published yet.</p>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {notices.map((notice) => (
                <Link
                  key={notice._id}
                  to={`/notices/${notice._id}`}
                  className="flex items-center justify-between gap-3 py-3.5 hover:opacity-80 transition-opacity"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {notice.title}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {new Date(notice.publishDate || notice.createdAt).toLocaleDateString()} ·{' '}
                      {notice.category || 'general'}
                    </p>
                  </div>
                  <Badge variant={notice.priority === 'urgent' ? 'danger' : 'neutral'}>
                    {notice.priority || 'normal'}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming Events */}
        <Card padding="p-6">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-zinc-500" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Upcoming Events
              </h2>
            </div>
            <Link
              to="/events"
              className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
            >
              Calendar
            </Link>
          </div>
          {events.length === 0 ? (
            <p className="pt-4 text-sm text-zinc-500 dark:text-zinc-400">
              No upcoming events scheduled.
            </p>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {events.map((evt) => {
                const isRsvped = evt.attendees?.some(
                  (a) => String(a.user?._id || a.user) === String(user?._id)
                );
                return (
                  <Link
                    key={evt._id}
                    to={`/events/${evt._id}`}
                    className="flex items-center justify-between gap-3 py-3.5 hover:opacity-80 transition-opacity"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {evt.title}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {new Date(evt.date).toLocaleDateString()} · {evt.mode || evt.location}
                      </p>
                    </div>
                    {isRsvped ? (
                      <Badge variant="success">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Going
                      </Badge>
                    ) : (
                      <Badge variant="neutral">{evt.type || 'Event'}</Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboard;
