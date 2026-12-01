import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, Edit3, Eye, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  SearchFilterBar,
  Select,
  SkeletonTable,
  Table,
  Textarea,
} from '../../components/ui';

const EMPTY_JOB = {
  title: '',
  company: '',
  location: '',
  type: 'full-time',
  experience: 'entry-level',
  description: '',
  applicationDeadline: '',
  applicationLink: '',
  status: 'active',
};

const JobManagement = () => {
  const { api } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ type: '', experience: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_JOB);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (filter.type) params.append('type', filter.type);
      if (filter.experience) params.append('experience', filter.experience);
      const res = await api.get(`/jobs?${params.toString()}`);
      setJobs(res.data?.jobs || []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      setError('Unable to load job postings.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.experience, filter.type]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const filteredJobs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title?.toLowerCase().includes(q) ||
        j.company?.toLowerCase().includes(q) ||
        j.location?.toLowerCase().includes(q)
    );
  }, [jobs, searchTerm]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_JOB);
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingId(job._id);
    setFormData({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      type: job.type || 'full-time',
      experience: job.experience || 'entry-level',
      description: job.description || '',
      applicationDeadline: job.applicationDeadline
        ? job.applicationDeadline.slice(0, 10)
        : '',
      applicationLink: job.applicationLink || '',
      status: job.status || 'active',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/jobs/${editingId}`, formData);
        toast.success('Job updated');
      } else {
        await api.post('/jobs', formData);
        toast.success('Job published');
      }
      setModalOpen(false);
      await fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'closed' ? 'active' : 'closed';
    try {
      await api.put(`/jobs/${job._id}`, { status: nextStatus });
      toast.success(nextStatus === 'closed' ? 'Posting closed' : 'Posting activated');
      await fetchJobs();
    } catch {
      toast.error('Failed to change status');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/jobs/${deleteTarget._id}`);
      toast.success('Job deleted');
      setDeleteTarget(null);
      await fetchJobs();
    } catch {
      toast.error('Failed to delete job');
    }
  };

  const columns = [
    {
      key: 'role',
      header: 'Position',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{row.title}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {row.company} · {row.location}
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <Badge variant="neutral">{row.type}</Badge>,
    },
    {
      key: 'applicants',
      header: 'Applicants',
      render: (row) => (
        <span className="tabular-nums text-xs text-zinc-600 dark:text-zinc-400">
          {row.applications?.length || 0}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <button type="button" onClick={() => handleToggleStatus(row)}>
          <Badge variant={row.status === 'closed' ? 'danger' : 'success'}>
            {row.status || 'active'}
          </Badge>
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link to={`/jobs/${row._id}`}>
            <Button variant="ghost" size="sm" aria-label={`View ${row.title}`}>
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${row.title}`}
            onClick={() => openEditModal(row)}
          >
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${row.title}`}
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="h-3.5 w-3.5 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Content Management
          </p>
          <h1 className="mt-1 page-title">Job Postings</h1>
          <p className="page-description">
            Publish, edit, close, or moderate campus placement and internship listings.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={openCreateModal}
        >
          New Job Posting
        </Button>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search jobs by title, company, or location..."
        hasActiveFilters={Boolean(searchTerm || filter.type || filter.experience)}
        onClear={() => {
          setSearchTerm('');
          setFilter({ type: '', experience: '' });
        }}
        filters={
          <>
            <Select
              aria-label="Filter by job type"
              value={filter.type}
              onChange={(e) => setFilter((p) => ({ ...p, type: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </Select>
            <Select
              aria-label="Filter by experience"
              value={filter.experience}
              onChange={(e) => setFilter((p) => ({ ...p, experience: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All levels</option>
              <option value="entry-level">Entry level</option>
              <option value="mid-level">Mid level</option>
              <option value="senior-level">Senior level</option>
            </Select>
          </>
        }
      />

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchJobs} />
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description="Create a job posting or clear your active search filters."
        />
      ) : (
        <Table columns={columns} rows={filteredJobs} />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Job Posting' : 'Create Job Posting'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              required
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
            />
            <Input
              label="Company"
              required
              value={formData.company}
              onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Location"
              required
              value={formData.location}
              onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
            />
            <Select
              label="Type"
              value={formData.type}
              onChange={(e) => setFormData((p) => ({ ...p, type: e.target.value }))}
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
              <option value="remote">Remote</option>
            </Select>
            <Select
              label="Experience"
              value={formData.experience}
              onChange={(e) => setFormData((p) => ({ ...p, experience: e.target.value }))}
            >
              <option value="entry-level">Entry level</option>
              <option value="mid-level">Mid level</option>
              <option value="senior-level">Senior level</option>
              <option value="executive">Executive</option>
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Application deadline"
              type="date"
              required
              value={formData.applicationDeadline}
              onChange={(e) =>
                setFormData((p) => ({ ...p, applicationDeadline: e.target.value }))
              }
            />
            <Input
              label="Application URL"
              type="url"
              required
              placeholder="https://company.com/careers"
              value={formData.applicationLink}
              onChange={(e) => setFormData((p) => ({ ...p, applicationLink: e.target.value }))}
            />
          </div>
          <Textarea
            label="Description"
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingId ? 'Save changes' : 'Create job'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete job posting?"
        description={`Remove "${deleteTarget?.title}" permanently.`}
        size="sm"
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={confirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default JobManagement;
