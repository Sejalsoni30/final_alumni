import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCheck, MessageSquare, Plus } from 'lucide-react';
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
  SearchFilterBar,
  Select,
  SkeletonCard,
  Tabs,
  Textarea,
} from '../../components/ui';

const MessagesPage = () => {
  const { api, user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ type: 'received', isRead: '' });

  // Compose modal
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeForm, setComposeForm] = useState({
    recipient: '',
    subject: '',
    content: '',
  });
  const [sending, setSending] = useState(false);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ type: filter.type, limit: '30' });
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      if (filter.isRead !== '') params.append('isRead', filter.isRead);

      const [msgRes, connList] = await Promise.all([
        api.get(`/messages?${params.toString()}`),
        workspaceService.fetchConnections().catch(() => []),
      ]);
      setMessages(msgRes.data?.messages || []);
      setConnections(connList.filter((c) => c.status === 'accepted'));
    } catch (err) {
      console.error('Failed to load messages:', err);
      setError('Unable to load your messages.');
    } finally {
      setLoading(false);
    }
  }, [api, filter.isRead, filter.type, searchTerm]);

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  const markAsRead = async (messageId) => {
    try {
      await api.put(`/messages/${messageId}/read`);
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, isRead: true } : m))
      );
      toast.success('Marked as read');
    } catch {
      toast.error('Failed to update message status');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/messages/read-all');
      setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
      toast.success('All messages marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const handleSendCompose = async (e) => {
    e.preventDefault();
    if (!composeForm.recipient || !composeForm.subject.trim() || !composeForm.content.trim()) {
      toast.error('Please fill in recipient, subject, and message');
      return;
    }
    setSending(true);
    try {
      await api.post('/messages', {
        recipient: composeForm.recipient,
        subject: composeForm.subject.trim(),
        content: composeForm.content.trim(),
      });
      toast.success('Message sent');
      setComposeOpen(false);
      setComposeForm({ recipient: '', subject: '', content: '' });
      loadInbox();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send message');
    } finally {
      setSending(false);
    }
  };

  // Connected partner list for starting 1-on-1 chat directly
  const connectedPartners = connections
    .map((c) => {
      const reqId = String(c.requester?._id || c.requester);
      return reqId === String(user?._id) ? c.recipient : c.requester;
    })
    .filter((p) => p && p._id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Conversations
          </p>
          <h1 className="mt-1 page-title">Messages</h1>
          <p className="page-description">
            1-on-1 mentorship threads and career discussions across the SPU network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            items={[
              { value: 'received', label: 'Inbox' },
              { value: 'sent', label: 'Sent' },
            ]}
            value={filter.type}
            onChange={(type) => setFilter((p) => ({ ...p, type }))}
            variant="segmented"
          />
          {filter.type === 'received' && messages.some((m) => !m.isRead) && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
              onClick={handleMarkAllRead}
            >
              Mark all read
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => setComposeOpen(true)}
          >
            New Message
          </Button>
        </div>
      </div>

      {/* Connected Mentors Quick Chat Row */}
      {connectedPartners.length > 0 && (
        <Card padding="p-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Active 1-on-1 connections
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {connectedPartners.map((partner) => (
              <button
                key={partner._id}
                type="button"
                onClick={() => navigate(`/messages/conversation/${partner._id}`)}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-accent-500 transition-colors"
              >
                <Avatar src={partner.profile?.avatar} name={partner.name} size="xs" />
                <span>{partner.name}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search conversations by subject or message content..."
        hasActiveFilters={Boolean(searchTerm || filter.isRead !== '')}
        onClear={() => {
          setSearchTerm('');
          setFilter((p) => ({ ...p, isRead: '' }));
        }}
        filters={
          <Select
            aria-label="Filter by read status"
            value={filter.isRead}
            onChange={(e) => setFilter((p) => ({ ...p, isRead: e.target.value }))}
            className="sm:w-36"
          >
            <option value="">All status</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </Select>
        }
      />

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadInbox} />
      ) : messages.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No messages yet"
          description="Connect with an alumni mentor or student to start a 1-on-1 conversation."
          action={
            connectedPartners.length > 0 && (
              <Button variant="primary" size="sm" onClick={() => setComposeOpen(true)}>
                Start a conversation
              </Button>
            )
          }
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {messages.map((msg) => {
              const peer = filter.type === 'received' ? msg.sender : msg.recipient;
              return (
                <div
                  key={msg._id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-zinc-50/70 dark:hover:bg-zinc-900/60 transition-colors"
                >
                  <Link
                    to={peer?._id ? `/messages/conversation/${peer._id}` : `/messages/${msg._id}`}
                    className="flex items-start gap-3 min-w-0 flex-1"
                  >
                    <Avatar src={peer?.profile?.avatar} name={peer?.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {peer?.name || 'Portal Member'}
                        </span>
                        {filter.type === 'received' && !msg.isRead && (
                          <Badge variant="accent">Unread</Badge>
                        )}
                        <span className="text-[11px] text-zinc-400">
                          {new Date(msg.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="truncate text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        {msg.subject}
                      </p>
                      <p className="line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {msg.content}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2 shrink-0">
                    {filter.type === 'received' && !msg.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead(msg._id)}
                      >
                        Mark read
                      </Button>
                    )}
                    <Link to={`/messages/${msg._id}`}>
                      <Button variant="secondary" size="sm">
                        Open thread
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Compose Message Modal */}
      <Modal
        isOpen={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="New Message"
        description="Send a direct message to one of your accepted mentorship connections."
        size="md"
      >
        <form onSubmit={handleSendCompose} className="space-y-4">
          <Select
            label="Recipient"
            required
            value={composeForm.recipient}
            onChange={(e) => setComposeForm((p) => ({ ...p, recipient: e.target.value }))}
          >
            <option value="">Select a connected member...</option>
            {connectedPartners.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.role})
              </option>
            ))}
          </Select>

          <Input
            label="Subject"
            required
            placeholder="e.g. Portfolio review or career guidance"
            value={composeForm.subject}
            onChange={(e) => setComposeForm((p) => ({ ...p, subject: e.target.value }))}
          />

          <Textarea
            label="Message"
            required
            rows={4}
            placeholder="Write your message..."
            value={composeForm.content}
            onChange={(e) => setComposeForm((p) => ({ ...p, content: e.target.value }))}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setComposeOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={sending}>
              Send message
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MessagesPage;
