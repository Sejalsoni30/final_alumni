import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Eye, Pin } from 'lucide-react';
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
} from '../../components/ui';

const PRIORITY_VARIANTS = {
  urgent: 'danger',
  high: 'warning',
  medium: 'accent',
  low: 'neutral',
};

const NoticesPage = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ category: '', priority: '' });

  const loadNotices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await workspaceService.fetchNotices({ limit: 50 });
      setNotices(data?.notices || []);
    } catch (err) {
      console.error('Failed to fetch notices:', err);
      setError('Unable to load notices.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  const filteredNotices = useMemo(() => {
    const list = notices.filter((n) => {
      if (filter.category && n.category !== filter.category) return false;
      if (filter.priority && n.priority !== filter.priority) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hit =
          n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
  }, [filter.category, filter.priority, notices, searchTerm]);

  const hasFilters = Boolean(searchTerm || filter.category || filter.priority);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Announcements
        </p>
        <h1 className="mt-1 page-title">Official Notices</h1>
        <p className="page-description">
          University circulars, placement announcements, and administrative bulletins.
        </p>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search notices by title or content..."
        hasActiveFilters={hasFilters}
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
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadNotices} />
      ) : filteredNotices.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No notices found"
          description="Try clearing your search or category filter."
        />
      ) : (
        <div className="space-y-3">
          {filteredNotices.map((notice) => (
            <Card key={notice._id} padding="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {notice.isPinned && (
                      <Pin
                        className="h-3.5 w-3.5 text-accent-600 dark:text-accent-500"
                        strokeWidth={2}
                      />
                    )}
                    <Link
                      to={`/notices/${notice._id}`}
                      className="text-base font-semibold text-zinc-900 dark:text-zinc-100 hover:text-accent-600 dark:hover:text-accent-400"
                    >
                      {notice.title}
                    </Link>
                    {notice.category && <Badge variant="neutral">{notice.category}</Badge>}
                    {notice.priority && (
                      <Badge variant={PRIORITY_VARIANTS[notice.priority] || 'neutral'}>
                        {notice.priority}
                      </Badge>
                    )}
                  </div>

                  {notice.content && (
                    <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {notice.content}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {new Date(notice.publishDate || notice.createdAt).toLocaleDateString()}
                    </span>
                    {typeof notice.views === 'number' && (
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {notice.views} views
                      </span>
                    )}
                  </div>
                </div>

                <Link to={`/notices/${notice._id}`} className="shrink-0">
                  <Button variant="secondary" size="sm">
                    Read Notice
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default NoticesPage;
