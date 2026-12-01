import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Check,
  MessageSquare,
  Plus,
  UserPlus,
  Users,
  X,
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

const AlumniDashboard = () => {
  const { api, user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingRequests, setPendingRequests] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [recentMessages, setRecentMessages] = useState([]);
  const [busyRequestId, setBusyRequestId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pendingRes, jobsRes, eventsRes, messagesRes] = await Promise.all([
        workspaceService.fetchPendingConnections().catch(() => []),
        workspaceService.fetchJobs({ limit: 10 }, true),
        workspaceService.fetchEvents({ status: 'upcoming', limit: 4 }),
        api.get('/messages?type=received&limit=5').catch(() => ({ data: { messages: [] } })),
      ]);

      setPendingRequests(pendingRes || []);
      setMyJobs(jobsRes?.jobs || []);
      setEvents(eventsRes?.events || []);
      setRecentMessages(messagesRes.data?.messages || []);
    } catch (err) {
      console.error('Failed to load alumni dashboard:', err);
      setError('Unable to load your alumni workspace.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRespond = async (studentId, status) => {
    setBusyRequestId(studentId);
    try {
      await workspaceService.respondConnectionRequest(studentId, status);
      toast.success(
        status === 'accepted' ? 'Mentorship request accepted' : 'Mentorship request declined'
      );
      setPendingRequests((prev) => prev.filter((req) => req._id !== studentId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update request');
    } finally {
      setBusyRequestId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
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
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const totalApplicants = myJobs.reduce(
    (sum, j) => sum + (j.applications?.length || 0),
    0
  );
  const myRsvps = events.filter((e) =>
    e.attendees?.some((a) => String(a.user?._id || a.user) === String(user?._id))
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Alumni Workspace
          </p>
          <h1 className="mt-1 page-title">Welcome, {user?.name?.split(' ')[0] || 'Alumnus'}</h1>
          <p className="page-description">
            Review mentorship requests, manage posted openings, and connect with SPU students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/jobs/my-posted">
            <Button variant="secondary" size="sm">
              My Postings
            </Button>
          </Link>
          <Link to="/jobs/post">
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Post Opportunity
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Mentorship Requests</span>
            <UserPlus className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {pendingRequests.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Awaiting review</p>
        </Card>

        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Active Postings</span>
            <Briefcase className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {myJobs.filter((j) => j.status !== 'closed').length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {totalApplicants} total applicants
          </p>
        </Card>

        <Card padding="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Unread / Recent Chats</span>
            <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {recentMessages.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {recentMessages.filter((m) => !m.isRead).length} unread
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
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {myRsvps.length} RSVPs confirmed
          </p>
        </Card>
      </div>

      {/* Mentorship Requests & Recent Messages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card padding="p-6">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Mentorship Requests
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Accept requests to unlock direct 1-on-1 conversations.
                </p>
              </div>
              <Link
                to="/connections/requests"
                className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
              >
                Manage all
              </Link>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="pt-4">
                <EmptyState
                  icon={Users}
                  title="No pending requests"
                  description="Student mentorship requests will appear here as they arrive."
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {pendingRequests.slice(0, 4).map((req) => (
                  <div
                    key={req._id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between first:pt-4 last:pb-0"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Avatar src={req.student?.profile?.avatar} name={req.student?.name} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {req.student?.name}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {req.student?.profile?.branch || 'Student'}
                          {req.student?.profile?.graduationYear
                            ? ` · Class of ${req.student.profile.graduationYear}`
                            : ''}
                        </p>
                        {req.note && (
                          <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                            “{req.note}”
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={busyRequestId === req._id}
                        leftIcon={<X className="h-3.5 w-3.5" />}
                        onClick={() => handleRespond(req._id, 'rejected')}
                      >
                        Decline
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        loading={busyRequestId === req._id}
                        leftIcon={<Check className="h-3.5 w-3.5" />}
                        onClick={() => handleRespond(req._id, 'accepted')}
                      >
                        Accept
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Recent Messages */}
        <div className="lg:col-span-5">
          <Card padding="p-6">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Recent Messages
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Latest questions from students and fellow alumni.
                </p>
              </div>
              <Link
                to="/messages"
                className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
              >
                Inbox
              </Link>
            </div>

            {recentMessages.length === 0 ? (
              <div className="pt-4">
                <EmptyState
                  icon={MessageSquare}
                  title="Inbox is clear"
                  description="New mentorship messages will appear here."
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {recentMessages.map((msg) => (
                  <button
                    key={msg._id}
                    type="button"
                    onClick={() => navigate(`/messages/${msg._id}`)}
                    className="w-full py-3.5 text-left hover:opacity-80 transition-opacity flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {msg.sender?.name || 'Member'}
                        </p>
                        {!msg.isRead && <Badge variant="accent">Unread</Badge>}
                      </div>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {msg.subject || msg.content}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* My Active Postings + Upcoming Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="p-6">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              My Job Postings
            </h2>
            <Link
              to="/jobs/my-posted"
              className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
            >
              Manage postings
            </Link>
          </div>
          {myJobs.length === 0 ? (
            <div className="pt-4">
              <EmptyState
                icon={Briefcase}
                title="No jobs posted yet"
                description="Refer a role from your team or share an internship with SPU students."
                action={
                  <Link to="/jobs/post">
                    <Button variant="secondary" size="sm">
                      Post Opportunity
                    </Button>
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {myJobs.slice(0, 4).map((job) => (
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
                      {job.company} · {job.applications?.length || 0} applicants
                    </p>
                  </div>
                  <Badge variant={job.status === 'closed' ? 'danger' : 'success'}>
                    {job.status || 'active'}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card padding="p-6">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Campus Events & RSVPs
            </h2>
            <Link
              to="/events"
              className="text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
            >
              All events
            </Link>
          </div>
          {events.length === 0 ? (
            <p className="pt-4 text-sm text-zinc-500 dark:text-zinc-400">
              No upcoming events right now.
            </p>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {events.map((evt) => (
                <Link
                  key={evt._id}
                  to={`/events/${evt._id}`}
                  className="flex items-center justify-between gap-3 py-3.5 hover:opacity-80 transition-opacity"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {evt.title}
                    </p>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {new Date(evt.date).toLocaleDateString()} · {evt.location}
                    </p>
                  </div>
                  <Badge variant="neutral">{evt.type || 'Event'}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AlumniDashboard;
