import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Edit3, Eye, FileText, Plus, Trash2 } from 'lucide-react';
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

const EMPTY_MOU = {
  title: '',
  partnerOrganization: '',
  category: 'academic',
  status: 'active',
  startDate: '',
  endDate: '',
  documentUrl: '',
  description: '',
  contactName: '',
  contactEmail: '',
  objectivesText: '',
  benefitsText: '',
};

const MOUManagement = () => {
  const { api } = useAuth();
  const [mous, setMous] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ category: '', status: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_MOU);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchMOUs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (filter.category) params.append('category', filter.category);
      if (filter.status) params.append('status', filter.status);
      const res = await api.get(`/mou?${params.toString()}`);
      setMous(res.data?.mous || []);
    } catch (err) {
      console.error('Failed to fetch MOUs:', err);
      setError('Unable to load MOU records.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.category, filter.status]);

  useEffect(() => {
    fetchMOUs();
  }, [fetchMOUs]);

  const filteredMOUs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return mous;
    return mous.filter(
      (m) =>
        m.title?.toLowerCase().includes(q) ||
        m.partnerOrganization?.toLowerCase().includes(q)
    );
  }, [mous, searchTerm]);

  const openCreate = () => {
    setEditingId(null);
    setFormData(EMPTY_MOU);
    setModalOpen(true);
  };

  const openEdit = (mou) => {
    setEditingId(mou._id);
    setFormData({
      title: mou.title || '',
      partnerOrganization: mou.partnerOrganization || '',
      category: mou.category || 'academic',
      status: mou.status || 'active',
      startDate: mou.startDate ? mou.startDate.slice(0, 10) : '',
      endDate: mou.endDate ? mou.endDate.slice(0, 10) : '',
      documentUrl: mou.documentUrl || '',
      description: mou.description || '',
      contactName: mou.contactPerson?.name || '',
      contactEmail: mou.contactPerson?.email || '',
      objectivesText: (mou.objectives || []).join('\n'),
      benefitsText: (mou.benefits || []).join('\n'),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: formData.title.trim(),
      partnerOrganization: formData.partnerOrganization.trim(),
      category: formData.category,
      status: formData.status,
      startDate: formData.startDate,
      endDate: formData.endDate,
      documentUrl: formData.documentUrl.trim(),
      description: formData.description.trim(),
      contactPerson: {
        name: formData.contactName.trim(),
        email: formData.contactEmail.trim(),
      },
      objectives: formData.objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: formData.benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/mou/${editingId}`, payload);
        toast.success('MOU updated');
      } else {
        await api.post('/mou', payload);
        toast.success('MOU created');
      }
      setModalOpen(false);
      await fetchMOUs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save MOU');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/mou/${deleteTarget._id}`);
      toast.success('MOU removed');
      setDeleteTarget(null);
      await fetchMOUs();
    } catch {
      toast.error('Failed to delete MOU');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Agreement',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{row.title}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{row.partnerOrganization}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral">{row.category}</Badge>,
    },
    {
      key: 'term',
      header: 'Validity',
      render: (row) => (
        <span className="text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
          {row.startDate ? new Date(row.startDate).toLocaleDateString() : '—'} –{' '}
          {row.endDate ? new Date(row.endDate).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'active'
              ? 'success'
              : row.status === 'expired'
              ? 'danger'
              : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link to={`/mou/${row._id}`}>
            <Button variant="ghost" size="sm" aria-label={`View ${row.title}`}>
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${row.title}`}
            onClick={() => openEdit(row)}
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
          <h1 className="mt-1 page-title">MOU Agreements</h1>
          <p className="page-description">
            Create and maintain Sardar Patel University industry and academic MOUs.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={openCreate}
        >
          New MOU
        </Button>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by MOU title or partner..."
        hasActiveFilters={Boolean(searchTerm || filter.category || filter.status)}
        onClear={() => {
          setSearchTerm('');
          setFilter({ category: '', status: '' });
        }}
        filters={
          <>
            <Select
              aria-label="Filter by category"
              value={filter.category}
              onChange={(e) => setFilter((p) => ({ ...p, category: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All categories</option>
              <option value="academic">Academic</option>
              <option value="research">Research</option>
              <option value="industry">Industry</option>
              <option value="international">International</option>
              <option value="training">Training</option>
              <option value="other">Other</option>
            </Select>
            <Select
              aria-label="Filter by status"
              value={filter.status}
              onChange={(e) => setFilter((p) => ({ ...p, status: e.target.value }))}
              className="sm:w-32"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
            </Select>
          </>
        }
      />

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMOUs} />
      ) : filteredMOUs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No MOUs found"
          description="Create an institutional MOU record or clear your filters."
        />
      ) : (
        <Table columns={columns} rows={filteredMOUs} />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit MOU' : 'Create MOU'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="MOU Title"
              required
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
            />
            <Input
              label="Partner Organization"
              required
              value={formData.partnerOrganization}
              onChange={(e) =>
                setFormData((p) => ({ ...p, partnerOrganization: e.target.value }))
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
            >
              <option value="academic">Academic</option>
              <option value="research">Research</option>
              <option value="industry">Industry</option>
              <option value="international">International</option>
              <option value="training">Training</option>
              <option value="other">Other</option>
            </Select>
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
            </Select>
            <Input
              label="Start date"
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => setFormData((p) => ({ ...p, startDate: e.target.value }))}
            />
            <Input
              label="End date"
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => setFormData((p) => ({ ...p, endDate: e.target.value }))}
            />
          </div>
          <Input
            label="Document URL"
            type="url"
            required
            placeholder="https://spuvvn.edu/mou/document.pdf"
            value={formData.documentUrl}
            onChange={(e) => setFormData((p) => ({ ...p, documentUrl: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Contact person name"
              required
              value={formData.contactName}
              onChange={(e) => setFormData((p) => ({ ...p, contactName: e.target.value }))}
            />
            <Input
              label="Contact person email"
              type="email"
              required
              value={formData.contactEmail}
              onChange={(e) => setFormData((p) => ({ ...p, contactEmail: e.target.value }))}
            />
          </div>
          <Textarea
            label="Description"
            required
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea
              label="Objectives (one per line)"
              rows={3}
              value={formData.objectivesText}
              onChange={(e) => setFormData((p) => ({ ...p, objectivesText: e.target.value }))}
            />
            <Textarea
              label="Benefits (one per line)"
              rows={3}
              value={formData.benefitsText}
              onChange={(e) => setFormData((p) => ({ ...p, benefitsText: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingId ? 'Save MOU' : 'Create MOU'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete MOU?"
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

export default MOUManagement;
