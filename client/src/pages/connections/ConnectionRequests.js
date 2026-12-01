import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Check, Clock, Users, X } from 'lucide-react';
import { workspaceService } from '../../services/workspaceService';
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

const ConnectionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await workspaceService.fetchPendingConnections();
      setRequests(list);
    } catch (err) {
      console.error('Failed to fetch connection requests:', err);
      setError('Failed to load mentorship requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleDecision = async (studentId, status) => {
    setProcessingId(studentId);
    try {
      await workspaceService.respondConnectionRequest(studentId, status);
      toast.success(
        status === 'accepted' ? 'Mentorship connection accepted' : 'Request declined'
      );
      setRequests((prev) => prev.filter((r) => r._id !== studentId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to process request');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Mentorship
        </p>
        <h1 className="mt-1 page-title">Mentorship Requests</h1>
        <p className="page-description">
          Review pending requests from SPU students seeking career guidance or referrals.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No pending requests"
          description="Students who request mentorship from the Alumni Directory will appear here."
        />
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Card key={req._id} padding="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar src={req.student?.profile?.avatar} name={req.student?.name} size="md" />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {req.student?.name}
                      </h2>
                      <Badge variant="warning">
                        <Clock className="mr-1 h-3 w-3" />
                        Pending
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {req.student?.email}
                      {req.student?.profile?.branch ? ` · ${req.student.profile.branch}` : ''}
                      {req.student?.profile?.graduationYear
                        ? ` · Class of ${req.student.profile.graduationYear}`
                        : ''}
                    </p>
                    {req.note && (
                      <p className="mt-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3 text-sm text-zinc-700 dark:text-zinc-300">
                        {req.note}
                      </p>
                    )}
                    {req.requestedAt && (
                      <p className="text-[11px] text-zinc-400">
                        Requested {new Date(req.requestedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={processingId === req._id}
                    leftIcon={<X className="h-3.5 w-3.5" />}
                    onClick={() => handleDecision(req._id, 'rejected')}
                  >
                    Decline
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={processingId === req._id}
                    leftIcon={<Check className="h-3.5 w-3.5" />}
                    onClick={() => handleDecision(req._id, 'accepted')}
                  >
                    Accept
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConnectionRequests;
