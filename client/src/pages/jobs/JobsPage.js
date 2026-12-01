import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bookmark,
  Briefcase,
  Building2,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import {
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  SearchFilterBar,
  Select,
  SkeletonCard,
  Tabs,
  Textarea,
} from '../../components/ui';

const APP_STATUS_BADGE = {
  applied: { label: 'Applied', variant: 'neutral' },
  shortlisted: { label: 'Shortlisted', variant: 'accent' },
  selected: { label: 'Selected', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

const JobsPage = ({ myPosted = false }) => {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ type: '', experience: '' });
  const [activeTab, setActiveTab] = useState('all'); // student: all|saved|applied; alumni myPosted: all|active|closed
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [applyingId, setApplyingId] = useState(null);

  // Alumni Edit & Applicants Drawers
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [applicantsJob, setApplicantsJob] = useState(null);
  const [, setStageVersion] = useState(0);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await workspaceService.fetchJobs({ limit: 50 }, myPosted);
      setJobs(data?.jobs || []);
      setBookmarkedIds(workspaceService.getBookmarkedIds('job', user?._id));
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      setError('Unable to load job opportunities right now.');
    } finally {
      setLoading(false);
    }
  }, [myPosted, user?._id]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleToggleBookmark = (jobId) => {
    const { ids, saved } = workspaceService.toggleBookmark('job', user?._id, jobId);
    setBookmarkedIds(ids);
    toast.success(saved ? 'Job saved to bookmarks' : 'Removed from saved jobs');
  };

  const handleApply = async (job) => {
    setApplyingId(job._id);
    try {
      await workspaceService.applyToJob(job._id);
      toast.success(`Applied to ${job.title}`);
      await loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit application');
    } finally {
      setApplyingId(null);
    }
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setEditForm({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      type: job.type || 'full-time',
      experience: job.experience || 'entry-level',
      status: job.status || 'active',
      description: job.description || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingJob) return;
    setSavingEdit(true);
    try {
      await workspaceService.updateJob(editingJob._id, editForm);
      toast.success('Job posting updated');
      setEditingJob(null);
      await loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update job');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleClose = async (job) => {
    const nextStatus = job.status === 'closed' ? 'active' : 'closed';
    try {
      await workspaceService.updateJob(job._id, { status: nextStatus });
      toast.success(nextStatus === 'closed' ? 'Posting closed' : 'Posting reopened');
      await loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to change status');
    }
  };

  const handleDeleteJob = async (job) => {
    try {
      await workspaceService.deleteJob(job._id);
      toast.success('Job posting deleted');
      await loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete posting');
    }
  };

  const handleStageChange = (jobId, applicantId, nextStage) => {
    workspaceService.setApplicationStatus(jobId, applicantId, nextStage);
    setStageVersion((v) => v + 1);
    toast.success(`Marked applicant as ${nextStage}`);
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matches =
          job.title?.toLowerCase().includes(q) ||
          job.company?.toLowerCase().includes(q) ||
          job.location?.toLowerCase().includes(q) ||
          (job.skillsRequired || []).some((s) => s.toLowerCase().includes(q));
        if (!matches) return false;
      }
      if (filters.type && job.type !== filters.type) return false;
      if (filters.experience && job.experience !== filters.experience) return false;

      if (myPosted) {
        if (activeTab === 'active' && job.status === 'closed') return false;
        if (activeTab === 'closed' && job.status !== 'closed') return false;
      } else if (isStudent) {
        if (activeTab === 'saved' && !bookmarkedIds.includes(job._id)) return false;
        if (
          activeTab === 'applied' &&
          !job.applications?.some((a) => String(a.user?._id || a.user) === String(user?._id))
        ) {
          return false;
        }
      }
      return true;
    });
  }, [activeTab, bookmarkedIds, filters.experience, filters.type, isStudent, jobs, myPosted, searchTerm, user?._id]);

  const appliedCount = useMemo(
    () =>
      jobs.filter((j) =>
        j.applications?.some((a) => String(a.user?._id || a.user) === String(user?._id))
      ).length,
    [jobs, user?._id]
  );

  const tabItems = myPosted
    ? [
        { value: 'all', label: 'All Postings', count: jobs.length },
        {
          value: 'active',
          label: 'Active',
          count: jobs.filter((j) => j.status !== 'closed').length,
        },
        {
          value: 'closed',
          label: 'Closed',
          count: jobs.filter((j) => j.status === 'closed').length,
        },
      ]
    : isStudent
    ? [
        { value: 'all', label: 'Browse All', count: jobs.length },
        { value: 'saved', label: 'Bookmarked', count: bookmarkedIds.length },
        { value: 'applied', label: 'My Applications', count: appliedCount },
      ]
    : [{ value: 'all', label: 'All Opportunities', count: jobs.length }];

  const hasFilters = Boolean(searchTerm || filters.type || filters.experience);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {myPosted ? 'Alumni Hiring' : 'Careers Hub'}
          </p>
          <h1 className="mt-1 page-title">
            {myPosted ? 'Manage Job Postings' : 'Jobs & Internships'}
          </h1>
          <p className="page-description">
            {myPosted
              ? 'Edit, close, and review student interest across opportunities you posted.'
              : 'Browse curated opportunities shared by Sardar Patel University alumni.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {tabItems.length > 1 && (
            <Tabs
              items={tabItems}
              value={activeTab}
              onChange={setActiveTab}
              variant="segmented"
            />
          )}
          {(myPosted || user?.role === 'alumni' || user?.role === 'admin') && (
            <Link to="/jobs/post">
              <Button variant="primary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Post Opportunity
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by title, company, location, or skill..."
        hasActiveFilters={hasFilters}
        onClear={() => {
          setSearchTerm('');
          setFilters({ type: '', experience: '' });
        }}
        filters={
          <>
            <Select
              aria-label="Filter by job type"
              value={filters.type}
              onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </Select>
            <Select
              aria-label="Filter by experience level"
              value={filters.experience}
              onChange={(e) => setFilters((p) => ({ ...p, experience: e.target.value }))}
              className="sm:w-40"
            >
              <option value="">All levels</option>
              <option value="entry-level">Entry level</option>
              <option value="mid-level">Mid level</option>
              <option value="senior-level">Senior level</option>
            </Select>
          </>
        }
      />

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadJobs} />
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={myPosted ? 'No job postings yet' : 'No matching jobs found'}
          description={
            myPosted
              ? 'Share an opening or internship with SPU students.'
              : 'Adjust your filters or check back soon for new alumni referrals.'
          }
          action={
            myPosted ? (
              <Link to="/jobs/post">
                <Button variant="primary" size="sm">
                  Post first job
                </Button>
              </Link>
            ) : (
              hasFilters && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setFilters({ type: '', experience: '' });
                  }}
                >
                  Clear filters
                </Button>
              )
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((job) => {
            const isSaved = bookmarkedIds.includes(job._id);
            const myApp = job.applications?.find(
              (a) => String(a.user?._id || a.user) === String(user?._id)
            );
            const appStage = myApp
              ? workspaceService.getApplicationStatus(job._id, user?._id, myApp.status)
              : null;
            const appBadge = appStage ? APP_STATUS_BADGE[appStage] || APP_STATUS_BADGE.applied : null;

            return (
              <Card key={job._id} padding="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="text-base font-semibold text-zinc-900 dark:text-zinc-100 hover:text-accent-600 dark:hover:text-accent-400"
                      >
                        {job.title}
                      </Link>
                      <Badge variant={job.status === 'closed' ? 'danger' : 'neutral'}>
                        {job.type}
                      </Badge>
                      {job.status === 'closed' && <Badge variant="danger">Closed</Badge>}
                      {appBadge && <Badge variant={appBadge.variant}>{appBadge.label}</Badge>}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {job.company}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {job.location}
                      </span>
                      {job.applicationDeadline && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Apply by {new Date(job.applicationDeadline).toLocaleDateString()}
                        </span>
                      )}
                      {job.applications && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {job.applications.length} applicants
                        </span>
                      )}
                    </div>

                    {job.description && (
                      <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                        {job.description}
                      </p>
                    )}

                    {job.skillsRequired?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skillsRequired.slice(0, 5).map((sk) => (
                          <Badge key={sk} variant="neutral">
                            {sk}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isStudent && !myPosted && (
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(job._id)}
                        aria-label={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                          isSaved
                            ? 'border-accent-500 bg-accent-50 text-accent-600 dark:bg-accent-950/30 dark:text-accent-400'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isSaved ? 'currentColor' : 'none'}
                          strokeWidth={1.75}
                        />
                      </button>
                    )}

                    <Link to={`/jobs/${job._id}`}>
                      <Button variant="secondary" size="sm">
                        Details
                      </Button>
                    </Link>

                    {isStudent && !myPosted && !myApp && job.status !== 'closed' && (
                      <Button
                        variant="primary"
                        size="sm"
                        loading={applyingId === job._id}
                        onClick={() => handleApply(job)}
                      >
                        Apply
                      </Button>
                    )}

                    {myPosted && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Users className="h-3.5 w-3.5" />}
                          onClick={() => setApplicantsJob(job)}
                        >
                          Applicants ({job.applications?.length || 0})
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                          onClick={() => handleOpenEdit(job)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => handleToggleClose(job)}
                        >
                          {job.status === 'closed' ? 'Reopen' : 'Close'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-500" />}
                          onClick={() => handleDeleteJob(job)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Job Modal (Alumni/Admin myPosted) */}
      <Modal
        isOpen={Boolean(editingJob)}
        onClose={() => setEditingJob(null)}
        title="Edit job posting"
        description={editingJob?.title}
        size="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            label="Job title"
            required
            value={editForm.title || ''}
            onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Company"
              required
              value={editForm.company || ''}
              onChange={(e) => setEditForm((p) => ({ ...p, company: e.target.value }))}
            />
            <Input
              label="Location"
              required
              value={editForm.location || ''}
              onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Type"
              value={editForm.type || 'full-time'}
              onChange={(e) => setEditForm((p) => ({ ...p, type: e.target.value }))}
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </Select>
            <Select
              label="Experience"
              value={editForm.experience || 'entry-level'}
              onChange={(e) => setEditForm((p) => ({ ...p, experience: e.target.value }))}
            >
              <option value="entry-level">Entry level</option>
              <option value="mid-level">Mid level</option>
              <option value="senior-level">Senior level</option>
            </Select>
            <Select
              label="Status"
              value={editForm.status || 'active'}
              onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </Select>
          </div>
          <Textarea
            label="Description"
            rows={4}
            value={editForm.description || ''}
            onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditingJob(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={savingEdit}>
              Save changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Applicants Inspection Drawer */}
      <Drawer
        isOpen={Boolean(applicantsJob)}
        onClose={() => setApplicantsJob(null)}
        title={`Applicants · ${applicantsJob?.title || ''}`}
        description={`${applicantsJob?.applications?.length || 0} candidates applied`}
      >
        {!applicantsJob?.applications?.length ? (
          <EmptyState
            icon={Users}
            title="No applicants yet"
            description="Student applications will appear here as candidates apply."
          />
        ) : (
          <div className="space-y-3">
            {applicantsJob.applications.map((app) => {
              const applicant = app.user || {};
              const applicantId = applicant._id || app.user;
              const currentStage = workspaceService.getApplicationStatus(
                applicantsJob._id,
                applicantId,
                app.status
              );
              const badge = APP_STATUS_BADGE[currentStage] || APP_STATUS_BADGE.applied;

              return (
                <Card key={applicantId || app._id} padding="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {applicant.name || 'Student Applicant'}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {applicant.profile?.branch || 'Student'}
                        {applicant.profile?.graduationYear
                          ? ` · Class of ${applicant.profile.graduationYear}`
                          : ''}
                      </p>
                      {app.appliedAt && (
                        <p className="mt-1 text-[11px] text-zinc-400">
                          Applied {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-zinc-200 dark:border-zinc-800 pt-3">
                    {['applied', 'shortlisted', 'selected', 'rejected'].map((stage) => (
                      <Button
                        key={stage}
                        size="sm"
                        variant={currentStage === stage ? 'primary' : 'secondary'}
                        onClick={() => handleStageChange(applicantsJob._id, applicantId, stage)}
                      >
                        {APP_STATUS_BADGE[stage].label}
                      </Button>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default JobsPage;
