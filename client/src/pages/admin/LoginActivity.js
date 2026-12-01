import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Activity, Download } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Pagination,
  SearchFilterBar,
  Select,
  SkeletonTable,
  Table,
} from '../../components/ui';

const LoginActivity = () => {
  const { api } = useAuth();
  const [logins, setLogins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ role: '', days: 30 });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchLoginActivity = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        days: String(filter.days),
        page: String(page),
        limit: '20',
      });
      if (filter.role) params.append('role', filter.role);

      const response = await api.get(`/users/activity/logins?${params.toString()}`);
      setLogins(response.data?.logins || []);
      setPages(response.data?.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to fetch login activity:', err);
      setError('Unable to load login activity.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.days, filter.role, page]);

  useEffect(() => {
    fetchLoginActivity();
  }, [fetchLoginActivity]);

  const filteredLogins = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return logins;
    return logins.filter(
      (l) =>
        l.name?.toLowerCase().includes(q) || l.email?.toLowerCase().includes(q)
    );
  }, [logins, searchTerm]);

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Last Login', 'Company', 'Branch'];
    const rows = filteredLogins.map((l) => [
      l.name || '',
      l.email || '',
      l.role || '',
      l.lastLogin ? new Date(l.lastLogin).toISOString() : '',
      l.profile?.currentCompany || '',
      l.profile?.branch || '',
    ]);
    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spu_login_activity_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'member',
      header: 'Member',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar src={row.profile?.avatar} name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{row.name}</p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Badge variant="neutral" className="capitalize">
          {row.role}
        </Badge>
      ),
    },
    {
      key: 'context',
      header: 'Department / Company',
      render: (row) => (
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          {row.profile?.currentCompany || row.profile?.branch || '—'}
        </span>
      ),
    },
    {
      key: 'lastLogin',
      header: 'Last Login',
      render: (row) => (
        <span className="text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
          {row.lastLogin ? new Date(row.lastLogin).toLocaleString() : '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Security & Audit
          </p>
          <h1 className="mt-1 page-title">Login Activity</h1>
          <p className="page-description">
            Recent authentication sessions across students, alumni, and staff.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Download className="h-3.5 w-3.5" />}
          onClick={handleExportCSV}
          disabled={filteredLogins.length === 0}
        >
          Export CSV
        </Button>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by member name or email..."
        hasActiveFilters={Boolean(searchTerm || filter.role || filter.days !== 30)}
        onClear={() => {
          setSearchTerm('');
          setFilter({ role: '', days: 30 });
          setPage(1);
        }}
        filters={
          <>
            <Select
              aria-label="Filter by role"
              value={filter.role}
              onChange={(e) => {
                setFilter((p) => ({ ...p, role: e.target.value }));
                setPage(1);
              }}
              className="sm:w-36"
            >
              <option value="">All roles</option>
              <option value="student">Students</option>
              <option value="alumni">Alumni</option>
            </Select>
            <Select
              aria-label="Filter by timeframe"
              value={filter.days}
              onChange={(e) => {
                setFilter((p) => ({ ...p, days: Number(e.target.value) }));
                setPage(1);
              }}
              className="sm:w-36"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </Select>
          </>
        }
      />

      {loading ? (
        <SkeletonTable rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchLoginActivity} />
      ) : filteredLogins.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No login records"
          description="No member logins matched your selected timeframe or filter."
        />
      ) : (
        <>
          <Table columns={columns} rows={filteredLogins} />
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default LoginActivity;
