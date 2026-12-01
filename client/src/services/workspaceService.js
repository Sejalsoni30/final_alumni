import { api } from './apiClient';

/**
 * Shared client-side storage helpers for UI states that are not yet backed
 * by dedicated database columns (job/mentor bookmarks and local applicant stage
 * tracking). Everything stays encapsulated here so swapping to real API
 * endpoints requires editing only this file.
 */
const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
};

const bookmarkKey = (kind, userId) => `spu_${kind}_bookmarks_${userId || 'anon'}`;
const STAGE_STORE_KEY = 'spu_job_application_stages';

export const workspaceService = {
  // --- Mentor & Job Bookmarks (local persistence layer) ---
  getBookmarkedIds(kind, userId) {
    return readStore(bookmarkKey(kind, userId), []);
  },

  toggleBookmark(kind, userId, itemId) {
    const current = this.getBookmarkedIds(kind, userId);
    const exists = current.includes(itemId);
    const next = exists ? current.filter((id) => id !== itemId) : [...current, itemId];
    writeStore(bookmarkKey(kind, userId), next);
    return { ids: next, saved: !exists };
  },

  // --- Application Status Tracking (supplements backend job.applications[].status) ---
  getApplicationStatus(jobId, applicantId, backendStatus = 'pending') {
    const stages = readStore(STAGE_STORE_KEY, {});
    const override = stages[`${jobId}:${applicantId}`];
    if (override) return override;
    // Normalize backend 'pending' to 'applied' for clear display
    return backendStatus === 'pending' ? 'applied' : backendStatus || 'applied';
  },

  setApplicationStatus(jobId, applicantId, status) {
    const stages = readStore(STAGE_STORE_KEY, {});
    stages[`${jobId}:${applicantId}`] = status;
    writeStore(STAGE_STORE_KEY, stages);
    return status;
  },

  // --- Users & Connections ---
  async fetchUsers(params = {}) {
    const res = await api.get('/users', { params });
    return res.data;
  },

  async fetchConnections() {
    const res = await api.get('/users/connections');
    return res.data?.connections || [];
  },

  async fetchPendingConnections() {
    const res = await api.get('/users/connections/pending');
    return res.data?.requests || [];
  },

  async sendConnectionRequest(userId, message) {
    const res = await api.post(`/users/${userId}/connect`, { message });
    return res.data;
  },

  async respondConnectionRequest(targetId, status) {
    const res = await api.put(`/users/connections/${targetId}/accept`, { status });
    return res.data;
  },

  // --- Jobs ---
  async fetchJobs(params = {}, myPosted = false) {
    const endpoint = myPosted ? '/jobs/my-posted' : '/jobs';
    const res = await api.get(endpoint, { params });
    return res.data;
  },

  async fetchJob(id) {
    const res = await api.get(`/jobs/${id}`);
    return res.data;
  },

  async applyToJob(id, payload = {}) {
    const res = await api.post(`/jobs/${id}/apply`, payload);
    return res.data;
  },

  async updateJob(id, payload) {
    const res = await api.put(`/jobs/${id}`, payload);
    return res.data;
  },

  async deleteJob(id) {
    const res = await api.delete(`/jobs/${id}`);
    return res.data;
  },

  // --- MOUs, Events, Notices ---
  async fetchMOUs(params = {}) {
    const res = await api.get('/mou', { params });
    return res.data;
  },

  async fetchEvents(params = {}) {
    const res = await api.get('/events', { params });
    return res.data;
  },

  async registerEvent(id) {
    const res = await api.post(`/events/${id}/register`);
    return res.data;
  },

  async unregisterEvent(id) {
    const res = await api.post(`/events/${id}/unregister`);
    return res.data;
  },

  async fetchNotices(params = {}) {
    const res = await api.get('/notices', { params });
    return res.data;
  },
};

export default workspaceService;
