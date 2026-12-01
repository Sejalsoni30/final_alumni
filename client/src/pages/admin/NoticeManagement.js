import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, Edit3, Eye, Pin, Plus, Trash2 } from 'lucide-react';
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

const EMPTY_NOTICE = {
  title: '',
  content: '',
  category: 'general',
  priority: 'medium',
  expiryDate: '',
  isPinned: false,
};

const NoticeManagement = () => {
  const { api } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ category: '', priority: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_NOTICE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (filter.category) params.append('category', filter.category);
      if (filter.priority) params.append('priority', filter.priority);
      const res = await api.get(`/notices?${params.toString()}`);
      setNotices(res.data?.notices || []);
    } catch (err) {
      console.error('Failed to fetch notices:', err);
      setError('Unable to load notices.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.category, filter.priority]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const filteredNotices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return notices;
    return notices.filter(
      (n) =>
        n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
    );
  }, [notices, searchTerm]);

  const openCreate = () => {
    setEditingId(null);
    setFormData(EMPTY_NOTICE);
    setModalOpen(true);
  };

  const openEdit = (notice) => {
    setEditingId(notice._id);
    setFormData({
      title: notice.title || '',
      content: notice.content || '',
      category: notice.category || 'general',
      priority: notice.priority || 'medium',
      expiryDate: notice.expiryDate ? notice.expiryDate.slice(0, 10) : '',
      isPinned: Boolean(notice.isPinned),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...formData,
      targetAudience: ['all'],
    };
    if (!payload.expiryDate) delete payload.expiryDate;

    try {
      if (editingId) {
        await api.put(`/notices/${editingId}`, payload);
        toast.success('Notice updated');
      } else {
        await api.post('/notices', payload);
        toast.success('Notice published');
      }
      setModalOpen(false);
      await fetchNotices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save notice');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (notice) => {
    try {
      await api.put(`/notices/${notice._id}/pin`);
      toast.success(notice.isPinned ? 'Notice unpinned' : 'Notice pinned');
      await fetchNotices();
    } catch {
      toast.error('Failed to update pin state');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/notices/${deleteTarget._id}`);
      toast.success('Notice deleted');
      setDeleteTarget(null);
      await fetchNotices();
    } catch {
      toast.error('Failed to delete notice');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Notice',
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.isPinned && <Pin className="h-3.5 w-3.5 text-accent-600" />}
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{row.title}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Published {new Date(row.publishDate || row.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral">{row.category}</Badge>,
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => (
        <Badge
          variant={
            row.priority === 'urgent'
              ? 'danger'
              : row.priority === 'high'
              ? 'warning'
              : 'neutral'
          }
        >
          {row.priority}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            aria-label={row.isPinned ? 'Unpin notice' : 'Pin notice'}
            onClick={() => handleTogglePin(row)}
          >
            <Pin
              className={`h-3.5 w-3.5 ${
                row.isPinned ? 'text-accent-600' : 'text-zinc-400'
              }`}
            />
          </Button>
          <Link to={`/notices/${row._id}`}>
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
          <h1 className="mt-1 page-title">Official Notices</h1>
          <p className="page-description">
            Publish, pin, and manage university notices across departments.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={openCreate}
        >
          Publish Notice
        </Button>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search notices by title or content..."
        hasActiveFilters={Boolean(searchTerm || filter.category || filter.priority)}
        onClear={() => {
          setSearchTerm('');
          setFilter({ category: '', priority: '' });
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
              <option value="placement">Placement</option>
              <option value="general">General</option>
              <option value="urgent">Urgent</option>
              <option value="achievement">Achievement</option>
              <option value="reminder">Reminder</option>
            </Select>
            <Select
              aria-label="Filter by priority"
              value={filter.priority}
              onChange={(e) => setFilter((p) => ({ ...p, priority: e.target.value }))}
              className="sm:w-32"
            >
              <option value="">All priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </>
        }
      />

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchNotices} />
      ) : filteredNotices.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No notices found"
          description="Publish an announcement or clear your filters."
        />
      ) : (
        <Table columns={columns} rows={filteredNotices} />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Notice' : 'Publish Notice'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Notice title"
            required
            value={formData.title}
            onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
            >
              <option value="general">General</option>
              <option value="academic">Academic</option>
              <option value="placement">Placement</option>
              <option value="urgent">Urgent</option>
              <option value="achievement">Achievement</option>
              <option value="reminder">Reminder</option>
            </Select>
            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            <Input
              label="Expiry date (optional)"
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData((p) => ({ ...p, expiryDate: e.target.value }))}
            />
          </div>
          <Textarea
            label="Notice content"
            required
            rows={5}
            value={formData.content}
            onChange={(e) => setFormData((p) => ({ ...p, content: e.target.value }))}
          />
          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isPinned}
              onChange={(e) => setFormData((p) => ({ ...p, isPinned: e.target.checked }))}
              className="h-4 w-4 rounded border-zinc-300 text-accent-600 focus:ring-accent-600"
            />
            Pin this notice to the top of notices list
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingId ? 'Save notice' : 'Publish notice'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete notice?"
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

export default NoticeManagement;
