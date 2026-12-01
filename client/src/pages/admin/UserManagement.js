import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, ShieldAlert, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Modal,
  SearchFilterBar,
  Select,
  SkeletonTable,
  Table,
} from '../../components/ui';

const UserManagement = () => {
  const { api, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ role: '', isActive: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (filter.role) params.append('role', filter.role);
      if (filter.isActive !== '') params.append('isActive', filter.isActive);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());

      const response = await api.get(`/users?${params.toString()}`);
      setUsers(response.data?.users || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Failed to load user directory.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.isActive, filter.role, searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleActive = async (targetUser) => {
    const nextActive = targetUser.isActive === false;
    try {
      await api.put(`/users/${targetUser._id}`, { isActive: nextActive });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, isActive: nextActive } : u))
      );
      toast.success(nextActive ? 'Account activated' : 'Account suspended');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleToggleVerify = async (targetUser) => {
    const nextVerified = !targetUser.profile?.isVerified;
    try {
      await api.put(`/users/${targetUser._id}`, {
        profile: { isVerified: nextVerified },
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === targetUser._id
            ? { ...u, profile: { ...(u.profile || {}), isVerified: nextVerified } }
            : u
        )
      );
      toast.success(nextVerified ? 'Member verified' : 'Verification removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update verification');
    }
  };

  const handleRoleChange = async (targetUser, nextRole) => {
    if (targetUser._id === currentUser?._id) {
      toast.error('You cannot change your own admin role');
      return;
    }
    try {
      await api.put(`/users/${targetUser._id}`, { role: nextRole });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, role: nextRole } : u))
      );
      toast.success(`Role updated to ${nextRole}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change role');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteTarget._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      toast.success('User removed');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Member',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar src={row.profile?.avatar} name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{row.name}</p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {row.profile?.currentCompany || row.profile?.branch || 'Portal member'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <select
          aria-label={`Role for ${row.name}`}
          value={row.role}
          disabled={row._id === currentUser?._id}
          onChange={(e) => handleRoleChange(row, e.target.value)}
          className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1 text-xs font-medium text-zinc-800 dark:text-zinc-200 disabled:opacity-60"
        >
          <option value="student">Student</option>
          <option value="alumni">Alumni</option>
          <option value="admin">Admin</option>
        </select>
      ),
    },
    {
      key: 'verification',
      header: 'Verification',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleToggleVerify(row)}
          className="inline-flex items-center gap-1.5 text-xs font-medium hover:opacity-80"
        >
          {row.profile?.isVerified || row.role === 'admin' ? (
            <Badge variant="success">
              <CheckCircle2 className="mr-1 h-3 w-3" />
              Verified
            </Badge>
          ) : (
            <Badge variant="warning">Pending</Badge>
          )}
        </button>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive !== false ? 'success' : 'danger'}>
          {row.isActive !== false ? 'Active' : 'Suspended'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={row._id === currentUser?._id}
            onClick={() => handleToggleActive(row)}
          >
            {row.isActive !== false ? 'Suspend' : 'Activate'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={row._id === currentUser?._id}
            aria-label={`Delete ${row.name}`}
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
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Administration
        </p>
        <h1 className="mt-1 page-title">User & Role Management</h1>
        <p className="page-description">
          Verify accounts, adjust portal roles, and suspend or restore member access.
        </p>
      </div>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search members by name or email..."
        hasActiveFilters={Boolean(searchTerm || filter.role || filter.isActive !== '')}
        onClear={() => {
          setSearchTerm('');
          setFilter({ role: '', isActive: '' });
        }}
        filters={
          <>
            <Select
              aria-label="Filter by role"
              value={filter.role}
              onChange={(e) => setFilter((p) => ({ ...p, role: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All roles</option>
              <option value="student">Students</option>
              <option value="alumni">Alumni</option>
              <option value="admin">Admins</option>
            </Select>
            <Select
              aria-label="Filter by account status"
              value={filter.isActive}
              onChange={(e) => setFilter((p) => ({ ...p, isActive: e.target.value }))}
              className="sm:w-36"
            >
              <option value="">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Suspended</option>
            </Select>
          </>
        }
      />

      {loading ? (
        <SkeletonTable rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match your query"
          description="Try clearing your search or status filter."
        />
      ) : (
        <Table columns={columns} rows={users} />
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete user permanently?"
        description={`This removes ${deleteTarget?.name || 'this user'} from the portal.`}
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/25 p-3 text-xs text-red-700 dark:text-red-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>This action cannot be undone. Consider suspending access instead if reversible.</span>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" loading={deleting} onClick={confirmDelete}>
              Delete permanently
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;
