import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, CheckCircle2, Clock, ExternalLink, MapPin, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import { Badge, Button, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

const EventDetails = () => {
  const { id } = useParams();
  const { api, user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/events/${id}`);
      setEvent(response.data);
    } catch (err) {
      console.error('Failed to fetch event:', err);
      setError('Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, [api, id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const isRegistered = (event?.attendees || []).some(
    (attendee) => String(attendee.user?._id || attendee.user) === String(user?._id)
  );
  const isFull = event?.maxParticipants && event.currentParticipants >= event.maxParticipants;

  const handleRsvp = async () => {
    setBusy(true);
    try {
      if (isRegistered) {
        await workspaceService.unregisterEvent(id);
        toast.success('Registration cancelled');
      } else {
        await workspaceService.registerEvent(id);
        toast.success('RSVP confirmed');
      }
      await fetchEvent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update RSVP');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <SkeletonCard />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchEvent} />;
  }

  if (!event) {
    return (
      <EmptyState
        title="Event not found"
        description="This event may have been removed."
        action={
          <Link to="/events">
            <Button variant="primary" size="sm">
              Back to Events
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Back to Events
      </Link>

      <Card padding="p-6 sm:p-8">
        <div className="flex flex-col gap-5 border-b border-zinc-200 dark:border-zinc-800 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {event.type && <Badge variant="neutral">{event.type}</Badge>}
              {event.mode && <Badge variant="neutral">{event.mode}</Badge>}
              {isRegistered && (
                <Badge variant="success">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Registered
                </Badge>
              )}
            </div>
            <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              {event.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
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
                {event.maxParticipants ? ` / ${event.maxParticipants}` : ''} registered
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {event.meetingLink && (
              <a href={event.meetingLink} target="_blank" rel="noreferrer">
                <Button
                  variant="secondary"
                  size="sm"
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  Join Link
                </Button>
              </a>
            )}
            <Button
              variant={isRegistered ? 'secondary' : 'primary'}
              size="sm"
              loading={busy}
              disabled={!isRegistered && isFull}
              onClick={handleRsvp}
            >
              {isRegistered ? 'Cancel RSVP' : isFull ? 'Event Full' : 'RSVP Now'}
            </Button>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Overview</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {event.description}
            </p>
          </div>

          {event.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {event.tags.map((t) => (
                <Badge key={t} variant="neutral">
                  {t}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default EventDetails;
