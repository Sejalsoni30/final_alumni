import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, Eye, FileText } from 'lucide-react';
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

const STATUS_VARIANTS = {
  active: 'success',
  pending: 'warning',
  expired: 'danger',
};

const MOUPage = () => {
  const [mous, setMous] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ category: '', status: '' });

  const loadMOUs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await workspaceService.fetchMOUs({ limit: 50 });
      setMous(data?.mous || []);
    } catch (err) {
      console.error('Failed to fetch MOUs:', err);
      setError('Unable to load university MOUs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMOUs();
  }, [loadMOUs]);

  const filteredMOUs = useMemo(() => {
    return mous.filter((mou) => {
      if (filter.category && mou.category !== filter.category) return false;
      if (filter.status && mou.status !== filter.status) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hit =
          mou.title?.toLowerCase().includes(q) ||
          mou.partnerOrganization?.toLowerCase().includes(q) ||
          mou.description?.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [filter.category, filter.status, mous, searchTerm]);

  const hasFilters = Boolean(searchTerm || filter.category || filter.status);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Partnerships
        </p>
        <h1 className="mt-1 page-title">University MOUs</h1>
        <p className="page-description">
          Memoranda of Understanding linking Sardar Patel University with research and industry
          partners.
        </p>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search MOUs by title, partner, or domain..."
        hasActiveFilters={hasFilters}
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
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadMOUs} />
      ) : filteredMOUs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching MOUs"
          description="Try resetting your filters to inspect all institutional partnerships."
        />
      ) : (
        <div className="space-y-3">
          {filteredMOUs.map((mou) => (
            <Card key={mou._id} padding="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/mou/${mou._id}`}
                      className="text-base font-semibold text-zinc-900 dark:text-zinc-100 hover:text-accent-600 dark:hover:text-accent-400"
                    >
                      {mou.title}
                    </Link>
                    {mou.category && <Badge variant="neutral">{mou.category}</Badge>}
                    {mou.status && (
                      <Badge variant={STATUS_VARIANTS[mou.status] || 'neutral'}>
                        {mou.status}
                      </Badge>
                    )}
                  </div>

                  {mou.description && (
                    <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {mou.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {mou.partnerOrganization && (
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {mou.partnerOrganization}
                      </span>
                    )}
                    {mou.startDate && mou.endDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {new Date(mou.startDate).toLocaleDateString()} –{' '}
                        {new Date(mou.endDate).toLocaleDateString()}
                      </span>
                    )}
                    {typeof mou.views === 'number' && (
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {mou.views} views
                      </span>
                    )}
                  </div>
                </div>

                <Link to={`/mou/${mou._id}`} className="shrink-0">
                  <Button variant="secondary" size="sm">
                    Read MOU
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

export default MOUPage;
