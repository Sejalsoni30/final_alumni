import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bookmark,
  Briefcase,
  ExternalLink,
  GraduationCap,
  MapPin,
  MessageSquare,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  SearchFilterBar,
  Select,
  SkeletonCard,
  Tabs,
  Textarea,
} from '../../components/ui';

const AlumniDirectory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [alumni, setAlumni] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewTab, setViewTab] = useState('all'); // all | bookmarked | connected
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    batch: '',
    branch: '',
    company: '',
    location: '',
    skill: '',
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  // Mentorship request & quick profile modal
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [requestNote, setRequestNote] = useState('');
  const [requestSending, setRequestSending] = useState(false);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        role: 'alumni',
        page,
        limit: 12,
      };
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (filters.batch) params.batch = filters.batch;
      if (filters.company) params.company = filters.company;
      if (filters.location) params.location = filters.location;

      const [usersRes, connRes] = await Promise.all([
        workspaceService.fetchUsers(params),
        workspaceService.fetchConnections().catch(() => []),
      ]);

      setAlumni(usersRes?.users || []);
      setPagination({
        total: usersRes?.pagination?.total || (usersRes?.users?.length || 0),
        pages: usersRes?.pagination?.pages || 1,
      });
      setConnections(connRes || []);
      setBookmarkedIds(workspaceService.getBookmarkedIds('mentor', user?._id));
    } catch (err) {
      console.error('Failed to load directory:', err);
      setError('Unable to load the alumni directory right now.');
    } finally {
      setLoading(false);
    }
  }, [filters.batch, filters.company, filters.location, page, searchTerm, user?._id]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const getConnectionStatus = useCallback(
    (otherId) => {
      const match = connections.find(
        (c) =>
          String(c.requester?._id || c.requester) === String(otherId) ||
          String(c.recipient?._id || c.recipient) === String(otherId)
      );
      return match?.status || null;
    },
    [connections]
  );

  // Client-side refinement for branch, skills, bookmarked, connected
  const displayedAlumni = useMemo(() => {
    return alumni.filter((person) => {
      if (person._id === user?._id) return false;
      if (filters.branch) {
        const branchVal = `${person.profile?.branch || ''} ${person.profile?.school || ''}`.toLowerCase();
        if (!branchVal.includes(filters.branch.toLowerCase())) return false;
      }
      if (filters.skill) {
        const skills = (person.profile?.skills || []).join(' ').toLowerCase();
        if (!skills.includes(filters.skill.toLowerCase())) return false;
      }
      if (viewTab === 'bookmarked' && !bookmarkedIds.includes(person._id)) return false;
      if (viewTab === 'connected' && getConnectionStatus(person._id) !== 'accepted') return false;
      return true;
    });
  }, [alumni, bookmarkedIds, filters.branch, filters.skill, getConnectionStatus, user?._id, viewTab]);

  const handleToggleBookmark = (targetId) => {
    const { ids, saved } = workspaceService.toggleBookmark('mentor', user?._id, targetId);
    setBookmarkedIds(ids);
    toast.success(saved ? 'Mentor saved to bookmarks' : 'Removed from bookmarks');
  };

  const handleOpenRequestModal = (person) => {
    setRequestTarget(person);
    setRequestNote(
      `Hello ${person.name}, I am exploring roles in ${
        person.profile?.currentCompany || 'your domain'
      } and would appreciate your mentorship.`
    );
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!requestTarget) return;
    setRequestSending(true);
    try {
      await workspaceService.sendConnectionRequest(requestTarget._id, requestNote.trim());
      toast.success(`Mentorship request sent to ${requestTarget.name}`);
      setRequestTarget(null);
      setRequestNote('');
      const updated = await workspaceService.fetchConnections().catch(() => []);
      setConnections(updated);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send mentorship request');
    } finally {
      setRequestSending(false);
    }
  };

  const hasActiveFilters = Boolean(
    searchTerm ||
      filters.batch ||
      filters.branch ||
      filters.company ||
      filters.location ||
      filters.skill
  );

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({ batch: '', branch: '', company: '', location: '', skill: '' });
    setPage(1);
  };

  const batches = Array.from({ length: 30 }, (_, idx) => String(new Date().getFullYear() - idx));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Directory
          </p>
          <h1 className="mt-1 page-title">Alumni & Mentors</h1>
          <p className="page-description">
            Search verified SPU alumni by batch, branch, company, location, and skills.
          </p>
        </div>

        <Tabs
          items={[
            { value: 'all', label: 'All Alumni', count: pagination.total },
            { value: 'bookmarked', label: 'Bookmarked', count: bookmarkedIds.length },
            {
              value: 'connected',
              label: 'Connected',
              count: connections.filter((c) => c.status === 'accepted').length,
            },
          ]}
          value={viewTab}
          onChange={setViewTab}
          variant="segmented"
        />
      </div>

      {/* Search and Filters */}
      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setPage(1);
        }}
        searchPlaceholder="Search by name, title, company, or expertise..."
        hasActiveFilters={hasActiveFilters}
        onClear={clearFilters}
        filters={
          <>
            <Select
              aria-label="Filter by batch year"
              value={filters.batch}
              onChange={(e) => {
                setFilters((prev) => ({ ...prev, batch: e.target.value }));
                setPage(1);
              }}
              className="sm:w-36"
            >
              <option value="">All batches</option>
              {batches.map((y) => (
                <option key={y} value={y}>
                  Class of {y}
                </option>
              ))}
            </Select>
            <Input
              aria-label="Filter by branch or department"
              placeholder="Branch / Dept"
              value={filters.branch}
              onChange={(e) => setFilters((prev) => ({ ...prev, branch: e.target.value }))}
              className="sm:w-36"
            />
            <Input
              aria-label="Filter by company"
              placeholder="Company"
              value={filters.company}
              onChange={(e) => {
                setFilters((prev) => ({ ...prev, company: e.target.value }));
                setPage(1);
              }}
              className="sm:w-36"
            />
            <Input
              aria-label="Filter by location"
              placeholder="Location"
              value={filters.location}
              onChange={(e) => {
                setFilters((prev) => ({ ...prev, location: e.target.value }));
                setPage(1);
              }}
              className="sm:w-32"
            />
            <Input
              aria-label="Filter by skill"
              placeholder="Skill (e.g. React)"
              value={filters.skill}
              onChange={(e) => setFilters((prev) => ({ ...prev, skill: e.target.value }))}
              className="sm:w-36"
            />
          </>
        }
      />

      {/* Directory Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDirectory} />
      ) : displayedAlumni.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching alumni found"
          description="Try broadening your filters or clearing your active search terms."
          action={
            hasActiveFilters && (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear all filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayedAlumni.map((person) => {
              const status = getConnectionStatus(person._id);
              const isSaved = bookmarkedIds.includes(person._id);

              return (
                <Card key={person._id} padding="p-5" className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedAlumni(person)}
                        className="flex items-center gap-3 text-left min-w-0 group"
                      >
                        <Avatar src={person.profile?.avatar} name={person.name} size="md" />
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-accent-600 dark:group-hover:text-accent-400">
                            {person.name}
                          </h3>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {person.profile?.jobTitle || 'Alumnus'}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(person._id)}
                        aria-label={isSaved ? 'Remove mentor bookmark' : 'Bookmark mentor'}
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                          isSaved
                            ? 'border-accent-500 bg-accent-50 text-accent-600 dark:bg-accent-950/30 dark:text-accent-400'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isSaved ? 'currentColor' : 'none'}
                          strokeWidth={1.75}
                        />
                      </button>
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {person.profile?.currentCompany && (
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span className="truncate">{person.profile.currentCompany}</span>
                        </div>
                      )}
                      {person.profile?.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span className="truncate">{person.profile.location}</span>
                        </div>
                      )}
                      {person.profile?.graduationYear && (
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                          <span className="truncate">
                            Class of {person.profile.graduationYear}
                            {person.profile?.branch ? ` · ${person.profile.branch}` : ''}
                          </span>
                        </div>
                      )}
                    </div>

                    {person.profile?.skills?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {person.profile.skills.slice(0, 4).map((sk) => (
                          <Badge key={sk} variant="neutral">
                            {sk}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedAlumni(person)}
                    >
                      View profile
                    </Button>

                    {status === 'accepted' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />}
                        onClick={() => navigate(`/messages/conversation/${person._id}`)}
                      >
                        Message
                      </Button>
                    ) : status === 'pending' ? (
                      <Badge variant="warning">Request pending</Badge>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />}
                        onClick={() => handleOpenRequestModal(person)}
                      >
                        Request Mentor
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <Pagination
            page={page}
            pages={pagination.pages}
            onPageChange={(next) => setPage(next)}
          />
        </>
      )}

      {/* Profile Inspection Modal */}
      <Modal
        isOpen={Boolean(selectedAlumni)}
        onClose={() => setSelectedAlumni(null)}
        title={selectedAlumni?.name || 'Alumni Profile'}
        description={
          selectedAlumni
            ? `${selectedAlumni.profile?.jobTitle || 'Alumnus'}${
                selectedAlumni.profile?.currentCompany
                  ? ` at ${selectedAlumni.profile.currentCompany}`
                  : ''
              }`
            : ''
        }
        size="md"
      >
        {selectedAlumni && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <Avatar
                src={selectedAlumni.profile?.avatar}
                name={selectedAlumni.name}
                size="lg"
              />
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Class of {selectedAlumni.profile?.graduationYear || 'N/A'}
                  {selectedAlumni.profile?.branch ? ` · ${selectedAlumni.profile.branch}` : ''}
                </p>
                {selectedAlumni.profile?.location && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedAlumni.profile.location}
                  </p>
                )}
              </div>
            </div>

            {selectedAlumni.profile?.bio && (
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {selectedAlumni.profile.bio}
              </p>
            )}

            {selectedAlumni.profile?.skills?.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Skills & Expertise
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAlumni.profile.skills.map((sk) => (
                    <Badge key={sk} variant="neutral">
                      {sk}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-4">
              <div className="flex items-center gap-3">
                {selectedAlumni.profile?.linkedin && (
                  <a
                    href={selectedAlumni.profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
                  >
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {selectedAlumni.profile?.github && (
                  <a
                    href={selectedAlumni.profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-600 dark:text-accent-500 hover:underline"
                  >
                    Portfolio / GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                {getConnectionStatus(selectedAlumni._id) === 'accepted' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/messages/conversation/${selectedAlumni._id}`)}
                  >
                    Open 1-on-1 Chat
                  </Button>
                ) : getConnectionStatus(selectedAlumni._id) === 'pending' ? (
                  <Badge variant="warning">Request pending</Badge>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const target = selectedAlumni;
                      setSelectedAlumni(null);
                      handleOpenRequestModal(target);
                    }}
                  >
                    Request Mentorship
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Send Mentorship Request Modal */}
      <Modal
        isOpen={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        title={`Request mentorship from ${requestTarget?.name || ''}`}
        description="Introduce yourself briefly so your mentor knows how they can help."
        size="sm"
      >
        <form onSubmit={handleSendRequest} className="space-y-4">
          <Textarea
            label="Message"
            rows={4}
            required
            value={requestNote}
            onChange={(e) => setRequestNote(e.target.value)}
            placeholder="Share your batch, goals, and what you'd like advice on..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRequestTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={requestSending}>
              Send Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AlumniDirectory;
