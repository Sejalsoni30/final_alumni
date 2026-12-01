import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Building2, Calendar, ExternalLink, Eye } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, Button, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

const MOUDetails = () => {
  const { id } = useParams();
  const { api } = useAuth();
  const [mou, setMou] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMOU = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/mou/${id}`);
      setMou(response.data);
    } catch (err) {
      console.error('Failed to fetch MOU:', err);
      setError('Unable to load this MOU document.');
    } finally {
      setLoading(false);
    }
  }, [api, id]);

  useEffect(() => {
    fetchMOU();
  }, [fetchMOU]);

  if (loading) return <SkeletonCard />;
  if (error) return <ErrorState message={error} onRetry={fetchMOU} />;
  if (!mou) {
    return (
      <EmptyState
        title="MOU not found"
        description="This agreement record may have been archived."
        action={
          <Link to="/mou">
            <Button variant="primary" size="sm">
              Back to MOUs
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/mou"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Back to MOUs
      </Link>

      <Card padding="p-6 sm:p-8">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {mou.category && <Badge variant="neutral">{mou.category}</Badge>}
            {mou.status && (
              <Badge variant={mou.status === 'active' ? 'success' : 'neutral'}>
                {mou.status}
              </Badge>
            )}
          </div>
          <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
            {mou.title}
          </h1>
          <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
            {mou.partnerOrganization}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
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

        <div className="mt-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Scope & Summary
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {mou.description}
            </p>
          </div>

          {mou.objectives?.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Key Objectives
              </h2>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                {mou.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>
          )}

          {mou.benefits?.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Student & Alumni Benefits
              </h2>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                {mou.benefits.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {mou.documentUrl && (
            <a href={mou.documentUrl} target="_blank" rel="noreferrer">
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                Open Reference Document
              </Button>
            </a>
          )}
        </div>
      </Card>
    </div>
  );
};

export default MOUDetails;
