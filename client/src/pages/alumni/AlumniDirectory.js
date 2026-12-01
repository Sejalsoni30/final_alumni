import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, resolveAssetUrl } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import {
  Users,
  Search,
  Building,
  MapPin,
  UserPlus,
  MessageCircle,
  Bookmark,
  Eye,
  X,
  GraduationCap,
  Briefcase,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AlumniDirectory = () => {
  const { api, user } = useAuth();
  const [directoryRole, setDirectoryRole] = useState(user?.role === 'alumni' ? 'student' : 'alumni');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [branches, setBranches] = useState([]);
  const [years, setYears] = useState([]);
  const [schools, setSchools] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const key = `spu_saved_mentors_${user?._id || 'guest'}`;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const key = `spu_saved_mentors_${user?._id || 'guest'}`;
      localStorage.setItem(key, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds, user?._id]);

  const toggleSaveMember = (member) => {
    setSavedIds((prev) => {
      const exists = prev.includes(member._id);
      const next = exists ? prev.filter((id) => id !== member._id) : [...prev, member._id];
      toast.success(exists ? `Removed ${member.name} from saved` : `Saved ${member.name}`);
      return next;
    });
  };

  const fetchConnections = useCallback(async () => {
    try {
      const response = await api.get('/users/connections');
      setConnections(response.data.connections || []);
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    }
  }, [api]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const getConnectionStatus = (userId) => {
    const conn = connections.find((c) => c.user?._id === userId);
    return conn ? conn.status : 'none';
  };

  const acceptedAlumni = connections.filter(
    (conn) => conn.status === 'accepted' && conn.user?.role === 'alumni'
  );

  const pendingAlumni = connections.filter(
    (conn) => conn.status === 'pending' && conn.user?.role === 'alumni'
  );

  const handleConnect = useCallback(
    async (memberId) => {
      try {
        await api.post(`/users/${memberId}/connect`);
        toast.success('Connection request sent!');
        fetchConnections();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to send request');
      }
    },
    [api, fetchConnections]
  );

  const handleMessage = (memberId) => {
    const status = getConnectionStatus(memberId);
    if (user?.role === 'student' && status !== 'accepted') {
      toast.error('Please wait for connection approval before messaging');
      return;
    }
    navigate(`/messages/conversation/${memberId}`);
  };

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ role: directoryRole, limit: 50 });
      if (searchTerm) params.append('search', searchTerm);
      if (yearFilter) params.append('graduationYear', yearFilter);
      if (branchFilter) params.append('branch', branchFilter);
      if (schoolFilter) params.append('school', schoolFilter);

      const response = await api.get(`/users?${params.toString()}`);
      const list = response.data.users || [];
      setMembers(list);
      setYears(
        [...new Set(list.map((item) => item.profile?.graduationYear).filter(Boolean))].sort(
          (a, b) => b - a
        )
      );
      setBranches([...new Set(list.map((item) => item.profile?.branch).filter(Boolean))].sort());
      setSchools([...new Set(list.map((item) => item.profile?.school).filter(Boolean))].sort());
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch directory');
    } finally {
      setLoading(false);
    }
  }, [api, branchFilter, directoryRole, schoolFilter, searchTerm, yearFilter]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const visibleMembers = useMemo(() => {
    if (!savedOnly) return members;
    return members.filter((m) => savedIds.includes(m._id));
  }, [members, savedIds, savedOnly]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title mb-1">
            {directoryRole === 'alumni' ? 'Alumni Directory' : 'Student Directory'}
          </h1>
          <p className="page-description">
            Connect with Sardar Patel University alumni, mentors, and students
          </p>
        </div>

        {/* Directory Mode & Saved Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => setDirectoryRole('alumni')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                directoryRole === 'alumni'
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Alumni
            </button>
            <button
              type="button"
              onClick={() => setDirectoryRole('student')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                directoryRole === 'student'
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Students
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              savedOnly
                ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-900/40 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Saved ({savedIds.length})</span>
          </button>
        </div>
      </div>

      {/* Connected Alumni Section */}
      {acceptedAlumni.length > 0 && (
        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Connected Alumni</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Alumni who accepted your connection request.
              </p>
            </div>
            <span className="badge badge-success">{acceptedAlumni.length} connected</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {acceptedAlumni.map((conn) => (
              <div
                key={conn.user._id}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-800/60"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{conn.user.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {conn.user.profile?.currentCompany ||
                        conn.user.profile?.branch ||
                        conn.user.profile?.school ||
                        'Alumni'}
                    </p>
                  </div>
                  <span className="badge badge-success">Connected</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleMessage(conn.user._id)}
                    className="btn btn-primary btn-sm"
                  >
                    Message
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMember(conn.user)}
                    className="btn btn-secondary btn-sm"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pendingAlumni.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Pending Requests
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Waiting for approval.
              </p>
            </div>
            <span className="badge badge-warning">{pendingAlumni.length} pending</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingAlumni.map((conn) => (
              <div
                key={conn.user._id}
                className="rounded-2xl border border-amber-200 dark:border-amber-800/50 p-4 bg-amber-50/70 dark:bg-amber-950/20 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{conn.user.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {conn.user.profile?.currentCompany || conn.user.profile?.branch || 'Alumni'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMember(conn.user)}
                  className="btn btn-secondary btn-sm"
                >
                  View Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, company, school, or branch..."
              className="input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select className="input" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="">All Branches</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
          >
            <option value="">All Schools</option>
            {schools.map((school) => (
              <option key={school} value={school}>
                {school}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleMembers.map((member) => {
          const avatarUrl = resolveAssetUrl(member.profile?.avatar);
          const status = getConnectionStatus(member._id);
          const isSaved = savedIds.includes(member._id);

          return (
            <div key={member._id} className="card flex flex-col justify-between hover:-translate-y-0.5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={member.name}
                        className="w-14 h-14 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/40 rounded-2xl flex items-center justify-center shrink-0">
                        <span className="text-primary-600 dark:text-primary-300 font-bold text-lg">
                          {member.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {member.name}
                      </h3>
                      {member.profile?.currentCompany && (
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                          {member.profile.currentCompany}
                        </p>
                      )}
                      {member.profile?.jobTitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {member.profile.jobTitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSaveMember(member)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Save member'}
                    className={`p-2 rounded-xl transition ${
                      isSaved
                        ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300'
                        : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {member.profile?.branch && (
                    <p className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 shrink-0" />
                      <span>{member.profile.branch}</span>
                    </p>
                  )}
                  {member.profile?.school && (
                    <p className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span>{member.profile.school}</span>
                    </p>
                  )}
                  {member.profile?.location && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{member.profile.location}</span>
                    </p>
                  )}
                  {member.profile?.graduationYear && (
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Batch of {member.profile.graduationYear}
                    </p>
                  )}
                </div>

                {Array.isArray(member.profile?.skills) && member.profile.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {member.profile.skills.slice(0, 3).map((skill) => (
                      <span key={skill} className="badge badge-secondary text-[11px]">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/70">
                {status !== 'none' && (
                  <div className="mb-3">
                    <span
                      className={`badge ${
                        status === 'accepted'
                          ? 'badge-success'
                          : status === 'pending'
                          ? 'badge-warning'
                          : 'badge-secondary'
                      }`}
                    >
                      {status === 'accepted'
                        ? 'Connected'
                        : status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {status !== 'accepted' && member._id !== user?._id && (
                    <button
                      type="button"
                      onClick={() => handleConnect(member._id)}
                      className="btn btn-success btn-sm inline-flex items-center gap-1.5"
                      disabled={status === 'pending'}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{status === 'pending' ? 'Pending' : 'Connect'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleMessage(member._id)}
                    className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Message</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMember(member)}
                    className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Profile</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {visibleMembers.length === 0 && (
        <div className="card text-center py-12">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            No {directoryRole === 'alumni' ? 'alumni' : 'students'} found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {savedOnly
              ? 'You have no saved members matching this filter yet.'
              : 'Try adjusting your search or filters.'}
          </p>
        </div>
      )}

      {/* Member Quick Profile Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/40 flex items-center justify-center text-primary-600 dark:text-primary-300 font-bold text-xl">
                  {selectedMember.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selectedMember.name}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    {selectedMember.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close profile preview"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {selectedMember.profile?.bio && (
                <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                  {selectedMember.profile.bio}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 text-xs">
                {selectedMember.profile?.currentCompany && (
                  <p className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-slate-400" />
                    <span>
                      {selectedMember.profile.jobTitle
                        ? `${selectedMember.profile.jobTitle} at `
                        : ''}
                      {selectedMember.profile.currentCompany}
                    </span>
                  </p>
                )}
                {selectedMember.profile?.branch && (
                  <p className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-slate-400" />
                    <span>{selectedMember.profile.branch}</span>
                  </p>
                )}
                {selectedMember.profile?.graduationYear && (
                  <p className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-slate-400" />
                    <span>Batch of {selectedMember.profile.graduationYear}</span>
                  </p>
                )}
                {selectedMember.profile?.location && (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{selectedMember.profile.location}</span>
                  </p>
                )}
              </div>

              {Array.isArray(selectedMember.profile?.skills) &&
                selectedMember.profile.skills.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMember.profile.skills.map((skill) => (
                        <span key={skill} className="badge badge-primary">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              {selectedMember.profile?.linkedin && (
                <a
                  href={selectedMember.profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
                >
                  <span>LinkedIn Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = selectedMember._id;
                  setSelectedMember(null);
                  handleMessage(id);
                }}
                className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="btn btn-secondary btn-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniDirectory;
