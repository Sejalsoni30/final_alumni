import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Edit3, Eye, Plus, Trash2 } from 'lucide-react';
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

const EMPTY_EVENT = {
  title: '',
  description: '',
  date: '',
  time: '11:00',
  duration: 60,
  location: '',
  type: 'seminar',
  mode: 'offline',
  maxParticipants: 100,
  registrationDeadline: '',
  registrationLink: '',
};

const EventManagement = () => {
  const { api } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ type: '', mode: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_EVENT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (filter.type) params.append('type', filter.type);
      if (filter.mode) params.append('mode', filter.mode);
      const res = await api.get(`/events?${params.toString()}`);
      setEvents(res.data?.events || []);
    } catch (err) {
      console.error('Failed to fetch events:', err);
      setError('Unable to load events.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.mode, filter.type]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title?.toLowerCase().includes(q) || ev.location?.toLowerCase().includes(q)
    );
  }, [events, searchTerm]);

  const openCreate = () => {
    setEditingId(null);
    setFormData(EMPTY_EVENT);
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev._id);
    setFormData({
      title: ev.title || '',
      description: ev.description || '',
      date: ev.date ? ev.date.slice(0, 10) : '',
      time: ev.time || '11:00',
      duration: ev.duration || 60,
      location: ev.location || '',
      type: ev.type || 'seminar',
      mode: ev.mode || 'offline',
      maxParticipants: ev.maxParticipants || 100,
      registrationDeadline: ev.registrationDeadline
        ? ev.registrationDeadline.slice(0, 10)
        : '',
      registrationLink: ev.registrationLink || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...formData,
      duration: Number(formData.duration),
      maxParticipants: Number(formData.maxParticipants),
      targetAudience: ['all'],
    };

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        toast.success('Event updated');
      } else {
        await api.post('/events', payload);
        toast.success('Event created');
      }
      setModalOpen(false);
      await fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save event');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/events/${deleteTarget._id}`);
      toast.success('Event deleted');
      setDeleteTarget(null);
      await fetchEvents();
    } catch {
      toast.error('Failed to delete event');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Event',
      render: (row) => (
        <div>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{row.title}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{row.location}</p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Date & Time',
      render: (row) => (
        <span className="text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
          {row.date ? new Date(row.date).toLocaleDateString() : '—'} · {row.time || ''}
        </span>
      ),
    },
    {
      key: 'mode',
      header: 'Mode',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Badge variant="neutral">{row.type}</Badge>
          <Badge variant="neutral">{row.mode}</Badge>
        </div>
      ),
    },
    {
      key: 'rsvps',
      header: 'RSVPs',
      render: (row) => (
        <span className="tabular-nums text-xs text-zinc-600 dark:text-zinc-400">
          {row.currentParticipants || 0} / {row.maxParticipants || '∞'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link to={`/events/${row._id}`}>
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
          <h1 className="mt-1 page-title">Events & Reunions</h1>
          <p className="page-description">
            Schedule seminars, workshops, webinars, and campus reunions.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={openCreate}
        >
          New Event
        </Button>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search events by title or venue..."
        hasActiveFilters={Boolean(searchTerm || filter.type || filter.mode)}
        onClear={() => {
          setSearchTerm('');
          setFilter({ type: '', mode: '' });
        }}
        filters={
          <>
            <Select
              aria-label="Filter by type"
              value={filter.type}
              onChange={(e) => setFilter((p) => ({ ...p, type: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All types</option>
              <option value="seminar">Seminar</option>
              <option value="workshop">Workshop</option>
              <option value="webinar">Webinar</option>
              <option value="meetup">Meetup</option>
              <option value="conference">Conference</option>
              <option value="networking">Networking</option>
            </Select>
            <Select
              aria-label="Filter by mode"
              value={filter.mode}
              onChange={(e) => setFilter((p) => ({ ...p, mode: e.target.value }))}
              className="sm:w-32"
            >
              <option value="">All modes</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="hybrid">Hybrid</option>
            </Select>
          </>
        }
      />

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchEvents} />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          description="Create an event or adjust your filters."
        />
      ) : (
        <Table columns={columns} rows={filteredEvents} />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Event' : 'Create Event'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Event title"
              required
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
            />
            <Input
              label="Location / Stream link"
              required
              value={formData.location}
              onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Input
              label="Date"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
            />
            <Input
              label="Time (HH:MM)"
              type="time"
              required
              value={formData.time}
              onChange={(e) => setFormData((p) => ({ ...p, time: e.target.value }))}
            />
            <Input
              label="Duration (mins)"
              type="number"
              min={15}
              max={480}
              required
              value={formData.duration}
              onChange={(e) => setFormData((p) => ({ ...p, duration: e.target.value }))}
            />
            <Input
              label="Max attendees"
              type="number"
              min={1}
              max={1000}
              required
              value={formData.maxParticipants}
              onChange={(e) =>
                setFormData((p) => ({ ...p, maxParticipants: e.target.value }))
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Type"
              value={formData.type}
              onChange={(e) => setFormData((p) => ({ ...p, type: e.target.value }))}
            >
              <option value="seminar">Seminar</option>
              <option value="workshop">Workshop</option>
              <option value="webinar">Webinar</option>
              <option value="meetup">Meetup</option>
              <option value="conference">Conference</option>
              <option value="networking">Networking</option>
            </Select>
            <Select
              label="Mode"
              value={formData.mode}
              onChange={(e) => setFormData((p) => ({ ...p, mode: e.target.value }))}
            >
              <option value="offline">Offline</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </Select>
            <Input
              label="Registration deadline"
              type="date"
              required
              value={formData.registrationDeadline}
              onChange={(e) =>
                setFormData((p) => ({ ...p, registrationDeadline: e.target.value }))
              }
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
              {editingId ? 'Save changes' : 'Create event'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete event?"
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

export default EventManagement;
