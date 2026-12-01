import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCheck, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar, Button, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

const MessageDetails = () => {
  const { id, userId } = useParams();
  const { api, user } = useAuth();
  const [message, setMessage] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (userId) {
        const res = await api.get(`/messages/conversation/${userId}`);
        setConversation(res.data);
      } else {
        const res = await api.get(`/messages/${id}`);
        setMessage(res.data);
      }
    } catch (err) {
      console.error('Failed to load conversation:', err);
      setError('Unable to load conversation thread.');
    } finally {
      setLoading(false);
    }
  }, [api, id, userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages?.length, message?.replies?.length]);

  const handleSendReply = async (e) => {
    e?.preventDefault();
    if (!replyText.trim()) return;

    setSending(true);
    try {
      if (userId) {
        const lastMsg = conversation?.messages?.[conversation.messages.length - 1];
        await api.post('/messages', {
          recipient: userId,
          subject: lastMsg?.subject || '1-on-1 Mentorship',
          content: replyText.trim(),
        });
      } else {
        await api.post(`/messages/${id}/reply`, { content: replyText.trim() });
      }
      setReplyText('');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <SkeletonCard />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  if (userId && conversation) {
    const otherUser = conversation.otherUser || {};
    const messages = conversation.messages || [];

    return (
      <div className="space-y-4">
        <Link
          to="/messages"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back to Messages
        </Link>

        <Card padding="p-0" className="overflow-hidden">
          <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 px-5 py-4">
            <Avatar src={otherUser.profile?.avatar} name={otherUser.name} size="md" />
            <div>
              <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {otherUser.name || 'Conversation'}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {otherUser.profile?.jobTitle || otherUser.role || 'Member'}
                {otherUser.profile?.currentCompany
                  ? ` · ${otherUser.profile.currentCompany}`
                  : ''}
              </p>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="h-[420px] overflow-y-auto p-5 space-y-3 bg-zinc-50/50 dark:bg-zinc-950/40"
          >
            {messages.length === 0 ? (
              <EmptyState
                title="No messages yet"
                description={`Start a 1-on-1 conversation with ${otherUser.name || 'this member'}.`}
              />
            ) : (
              messages.map((msg) => {
                const isMine = String(msg.sender?._id || msg.sender) === String(user?._id);
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm ${
                        isMine
                          ? 'bg-accent-600 text-white'
                          : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.content}</p>
                      <div
                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                          isMine ? 'text-blue-100' : 'text-zinc-400'
                        }`}
                      >
                        <span>
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {isMine && (
                          <CheckCheck
                            className={`h-3 w-3 ${msg.isRead ? 'text-white' : 'opacity-60'}`}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleSendReply}
            className="flex items-center gap-2 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4"
          >
            <input
              type="text"
              placeholder="Write a message..."
              className="input flex-1"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <Button
              type="submit"
              variant="primary"
              loading={sending}
              disabled={!replyText.trim()}
              rightIcon={<Send className="h-3.5 w-3.5" />}
            >
              Send
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  if (!message) {
    return (
      <EmptyState
        title="Message not found"
        description="This message thread may have been deleted."
        action={
          <Link to="/messages">
            <Button variant="primary" size="sm">
              Back to Messages
            </Button>
          </Link>
        }
      />
    );
  }

  const peer =
    String(message.sender?._id) === String(user?._id) ? message.recipient : message.sender;

  return (
    <div className="space-y-4">
      <Link
        to="/messages"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        Back to Messages
      </Link>

      <Card padding="p-6">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <Avatar src={peer?.profile?.avatar} name={peer?.name} size="md" />
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {message.subject}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                With {peer?.name} · {new Date(message.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
          {peer?._id && (
            <Link to={`/messages/conversation/${peer._id}`}>
              <Button variant="secondary" size="sm">
                Full 1-on-1 Chat
              </Button>
            </Link>
          )}
        </div>

        <div className="mt-5 space-y-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {message.content}
          </p>

          {message.replies?.length > 0 && (
            <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-800 pt-4">
              {message.replies.map((rep, idx) => (
                <div
                  key={rep._id || idx}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {rep.sender?.name || 'Member'}
                    </span>
                    <span>{new Date(rep.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                    {rep.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSendReply}
          className="mt-6 flex items-center gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-4"
        >
          <input
            type="text"
            placeholder="Write a reply..."
            className="input flex-1"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            loading={sending}
            disabled={!replyText.trim()}
            rightIcon={<Send className="h-3.5 w-3.5" />}
          >
            Reply
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default MessageDetails;
