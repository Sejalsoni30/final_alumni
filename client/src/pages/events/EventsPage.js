import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  SearchFilterBar,
  Select,
  SkeletonCard,
  Tabs,
} from '../../components/ui';

const EventsPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ type: '', mode: '', status: 'upcoming' });
  const [rsvpBusyId, setRsvpBusyId] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { status: filter.status, limit: 30 };
      if (filter.type) params.type = filter.type;
      if (filter.mode) params.mode = filter.mode;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      const data = await workspaceService.fetchEvents(params);
      setEvents(data?.events || []);
    } catch (err) {
      console.error('Failed to fetch events:', err);
      setError('Unable to load events right now.');
    } finally {
      setLoading(false);
    }
  }, [filter.mode, filter.status, filter.type, searchTerm]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleToggleRsvp = async (event, isRegistered) => {
    setRsvpBusyId(event._id);
    try {
      if (isRegistered) {
        await workspaceService.unregisterEvent(event._id);
        toast.success('Cancelled RSVP');
      } else {
        await workspaceService.registerEvent(event._id);
        toast.success(`Registered for ${event.title}`);
      }
      await loadEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update RSVP');
    } finally {
      setRsvpBusyId(null);
    }
  };

  const hasFilters = Boolean(searchTerm || filter.type || filter.mode);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Campus & Online
          </p>
          <h1 className="mt-1 page-title">Events & Reunions</h1>
          <p className="page-description">
            RSVP to seminars, technical workshops, webinars, and university reunions.
          </p>
        </div>

        <Tabs
          items={[
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'completed', label: 'Past' },
            { value: 'all', label: 'All' },
          ]}
          value={filter.status}
          onChange={(status) => setFilter((p) => ({ ...p, status }))}
          variant="segmented"
        />
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search events by title, speaker, location, or tags..."
        hasActiveFilters={hasFilters}
        onClear={() => {
          setSearchTerm('');
          setFilter((p) => ({ ...p, type: '', mode: '' }));
        }}
        filters={
          <>
            <Select
              aria-label="Filter by event type"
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
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events match your filters"
          description="Check back soon for new university seminars and alumni gatherings."
        />
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const isRegistered = (event.attendees || []).some(
              (a) => String(a.user?._id || a.user) === String(user?._id)
            );
            const isFull =
              event.maxParticipants && event.currentParticipants >= event.maxParticipants;

            return (
              <Card key={event._id} padding="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/events/${event._id}`}
                        className="text-base font-semibold text-zinc-900 dark:text-zinc-100 hover:text-accent-600 dark:hover:text-accent-400"
                      >
                        {event.title}
                      </Link>
                      {event.type && <Badge variant="neutral">{event.type}</Badge>}
                      {event.mode && <Badge variant="neutral">{event.mode}</Badge>}
                      {isRegistered && (
                        <Badge variant="success">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Going
                        </Badge>
                      )}
                    </div>

                    <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {event.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {new Date(event.date).toLocaleDateString()}
                      </span>
                      {event.time && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {event.time}
                        </span>
                      )}
                      {event.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {event.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {event.currentParticipants || 0}
                        {event.maxParticipants ? ` / ${event.maxParticipants}` : ''} attending
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link to={`/events/${event._id}`}>
                      <Button variant="secondary" size="sm">
                        View details
                      </Button>
                    </Link>
                    <Button
                      variant={isRegistered ? 'secondary' : 'primary'}
                      size="sm"
                      disabled={!isRegistered && isFull}
                      loading={rsvpBusyId === event._id}
                      onClick={() => handleToggleRsvp(event, isRegistered)}
                    >
                      {isRegistered ? 'Cancel RSVP' : isFull ? 'Full' : 'RSVP'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventsPage;
