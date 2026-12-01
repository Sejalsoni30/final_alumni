import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Clock,
  ExternalLink,
  MapPin,
  Send,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from '../../components/ui';

const APP_STATUS_BADGE = {
  applied: { label: 'Applied', variant: 'neutral' },
  shortlisted: { label: 'Shortlisted', variant: 'accent' },
  selected: { label: 'Selected', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

const JobDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await workspaceService.fetchJob(id);
      setJob(data);
      const savedIds = workspaceService.getBookmarkedIds('job', user?._id);
      setIsSaved(savedIds.includes(id));
    } catch (err) {
      console.error('Failed to fetch job:', err);
      setError('Could not load this job posting.');
    } finally {
      setLoading(false);
    }
  }, [id, user?._id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const handleApply = async () => {
    if (user?.role !== 'student') {
      toast.error('Only students can submit job applications');
      return;
    }

    setApplying(true);
    try {
      await workspaceService.applyToJob(id);
      toast.success('Application submitted');
      await fetchJob();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleToggleBookmark = () => {
    const { saved } = workspaceService.toggleBookmark('job', user?._id, id);
    setIsSaved(saved);
    toast.success(saved ? 'Job saved to bookmarks' : 'Removed from saved jobs');
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchJob} />;
  }

  if (!job) {
    return (
      <EmptyState
        title="Job posting not found"
        description="This listing may have been removed or closed."
        action={
          <Link to="/jobs">
            <Button variant="primary" size="sm">
              Back to Jobs
            </Button>
          </Link>
        }
      />
    );
  }

  const myApp = (job.applications || []).find(
    (app) => String(app.user?._id || app.user) === String(user?._id)
  );
  const currentStage = myApp
    ? workspaceService.getApplicationStatus(job._id, user?._id, myApp.status)
    : null;
  const stageBadge = currentStage ? APP_STATUS_BADGE[currentStage] || APP_STATUS_BADGE.applied : null;

  return (
    <div className="space-y-6">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Back to Jobs & Internships
      </Link>

      <Card padding="p-6 sm:p-8">
        <div className="flex flex-col gap-5 border-b border-zinc-200 dark:border-zinc-800 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">{job.type}</Badge>
              <Badge variant="neutral">{job.experience}</Badge>
              {job.status === 'closed' && <Badge variant="danger">Closed</Badge>}
              {stageBadge && <Badge variant={stageBadge.variant}>{stageBadge.label}</Badge>}
            </div>
            <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              {job.title}
            </h1>
            <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">{job.company}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                {job.location}
              </span>
              {job.applicationDeadline && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                {job.applications?.length || 0} applicants
              </span>
              {job.postedBy?.name && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Posted by {job.postedBy.name}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={isSaved ? 'currentColor' : 'none'}
                  strokeWidth={1.75}
                />
              }
              onClick={handleToggleBookmark}
            >
              {isSaved ? 'Saved' : 'Save'}
            </Button>

            {user?.role === 'student' && !myApp && job.status !== 'closed' && (
              <Button
                variant="primary"
                size="sm"
                loading={applying}
                leftIcon={<Send className="h-3.5 w-3.5" strokeWidth={1.75} />}
                onClick={handleApply}
              >
                Apply Now
              </Button>
            )}

            {job.applicationLink && (
              <a href={job.applicationLink} target="_blank" rel="noreferrer">
                <Button
                  variant="secondary"
                  size="sm"
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  External Link
                </Button>
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Role Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {job.description}
            </p>
          </div>

          {job.skillsRequired?.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Required Skills
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {job.skillsRequired.map((sk) => (
                  <Badge key={sk} variant="neutral">
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {job.salary && (
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Compensation Range
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {job.salary.min || job.salary.max
                  ? `${job.salary.currency || 'INR'} ${job.salary.min || ''} - ${job.salary.max || ''}`
                  : String(job.salary)}
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default JobDetails;
