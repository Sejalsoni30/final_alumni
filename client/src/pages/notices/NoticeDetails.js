import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye, Pin, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, Button, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

const NoticeDetails = () => {
  const { id } = useParams();
  const { api } = useAuth();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotice = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/notices/${id}`);
      setNotice(response.data);
    } catch (err) {
      console.error('Failed to fetch notice:', err);
      setError('Unable to load notice details.');
    } finally {
      setLoading(false);
    }
  }, [api, id]);

  useEffect(() => {
    fetchNotice();
  }, [fetchNotice]);

  if (loading) return <SkeletonCard />;
  if (error) return <ErrorState message={error} onRetry={fetchNotice} />;
  if (!notice) {
    return (
      <EmptyState
        title="Notice not found"
        description="This notice may have expired or been removed."
        action={
          <Link to="/notices">
            <Button variant="primary" size="sm">
              Back to Notices
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/notices"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Back to Notices
      </Link>

      <Card padding="p-6 sm:p-8">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {notice.isPinned && (
              <Badge variant="accent">
                <Pin className="mr-1 h-3 w-3" />
                Pinned
              </Badge>
            )}
            {notice.category && <Badge variant="neutral">{notice.category}</Badge>}
            {notice.priority && (
              <Badge variant={notice.priority === 'urgent' ? 'danger' : 'neutral'}>
                {notice.priority}
              </Badge>
            )}
          </div>
          <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
            {notice.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
              Published {new Date(notice.publishDate || notice.createdAt).toLocaleDateString()}
            </span>
            {notice.author?.name && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" strokeWidth={1.75} />
                By {notice.author.name}
              </span>
            )}
            {typeof notice.views === 'number' && (
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                {notice.views} views
              </span>
            )}
          </div>
        </div>

        <div className="mt-6">
          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {notice.content}
          </p>
        </div>
      </Card>
    </div>
  );
};

export default NoticeDetails;
