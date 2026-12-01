const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { getSupabase } = require('../config/supabase');
const { serializeMessage } = require('../utils/serializers');
const { auth } = require('../middleware/auth');

const router = express.Router();

const MESSAGE_SELECT =
  '*, sender_user:users!messages_sender_id_fkey(id, name, email, role, profile), recipient_user:users!messages_recipient_id_fkey(id, name, email, role, profile), reply_to_message:messages!messages_reply_to_fkey(id, subject, content, sender_id, recipient_id)';

// @route   GET /api/messages
// @desc    Get user messages (sent and received)
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('type').optional().isIn(['sent', 'received']).withMessage('Type must be sent or received'),
    query('isRead').optional().isBoolean().withMessage('isRead must be a boolean'),
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 10, type, isRead, sortBy = 'createdAt' } = req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;
      const sortColumn = sortBy === 'createdAt' ? 'created_at' : 'created_at';

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('messages')
        .select(MESSAGE_SELECT, { count: 'exact' })
        .eq('is_deleted', false);

      if (type === 'sent') {
        dbQuery = dbQuery.eq('sender_id', req.user._id);
      } else if (type === 'received') {
        dbQuery = dbQuery.eq('recipient_id', req.user._id);
      } else {
        dbQuery = dbQuery.or(`sender_id.eq.${req.user._id},recipient_id.eq.${req.user._id}`);
      }

      if (isRead !== undefined) {
        dbQuery = dbQuery.eq('is_read', isRead === 'true');
      }

      const [{ data, count, error }, { count: unreadCount }] = await Promise.all([
        dbQuery.order(sortColumn, { ascending: false }).range(from, to),
        supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('recipient_id', req.user._id)
          .eq('is_read', false)
          .eq('is_deleted', false),
      ]);

      if (error) {
        console.error('Get messages error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        messages: (data || []).map(serializeMessage),
        unreadCount: unreadCount || 0,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   GET /api/messages/stats
// @desc    Get message statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const [{ count: total }, { count: unread }] = await Promise.all([
      supabase.from('messages').select('*', { count: 'exact', head: true }).eq('is_deleted', false),
      supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
        .eq('is_deleted', false),
    ]);

    res.json({
      total: total || 0,
      unread: unread || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/read-all
// @desc    Mark all messages as read
// @access  Private
router.put('/read-all', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    await supabase
      .from('messages')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('recipient_id', req.user._id)
      .eq('is_read', false)
      .eq('is_deleted', false);

    res.json({ message: 'All messages marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/conversation/:userId
// @desc    Get conversation between current user and another user
// @access  Private
router.get(
  '/conversation/:userId',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 20 } = req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;
      const otherUserId = req.params.userId;

      const supabase = getSupabase();
      const { data: otherUser } = await supabase
        .from('users')
        .select('id, name, email, profile')
        .eq('id', otherUserId)
        .maybeSingle();

      if (!otherUser) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { data, count, error } = await supabase
        .from('messages')
        .select(MESSAGE_SELECT, { count: 'exact' })
        .eq('is_deleted', false)
        .or(
          `and(sender_id.eq.${req.user._id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${req.user._id})`
        )
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Conversation error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        messages: (data || []).map(serializeMessage),
        otherUser: {
          _id: otherUser.id,
          name: otherUser.name,
          email: otherUser.email,
          avatar: otherUser.profile?.avatar || '',
          currentCompany: otherUser.profile?.currentCompany || '',
        },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   GET /api/messages/:id
// @desc    Get message by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: messageRow, error } = await supabase
      .from('messages')
      .select(MESSAGE_SELECT)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !messageRow) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (messageRow.sender_id !== req.user._id && messageRow.recipient_id !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (messageRow.recipient_id === req.user._id && !messageRow.is_read) {
      const readAt = new Date().toISOString();
      await supabase
        .from('messages')
        .update({ is_read: true, read_at: readAt })
        .eq('id', messageRow.id);
      messageRow.is_read = true;
      messageRow.read_at = readAt;
    }

    res.json(serializeMessage(messageRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages
// @desc    Send a new message
// @access  Private
router.post(
  '/',
  auth,
  [
    body('recipient').isUUID().withMessage('Valid recipient ID is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('content').trim().notEmpty().withMessage('Message content is required'),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { recipient, subject, content, priority = 'medium', replyTo = null } = req.body;
      const supabase = getSupabase();

      const { data: recipientUser } = await supabase
        .from('users')
        .select('id, role, is_active')
        .eq('id', recipient)
        .maybeSingle();

      if (!recipientUser) {
        return res.status(404).json({ message: 'Recipient not found' });
      }
      if (!recipientUser.is_active) {
        return res.status(400).json({ message: 'Recipient account is not active' });
      }

      if (req.user.role === 'student' && recipientUser.role === 'alumni') {
        const { data: conn } = await supabase
          .from('connections')
          .select('id')
          .eq('requester_id', req.user._id)
          .eq('recipient_id', recipient)
          .eq('status', 'accepted')
          .maybeSingle();

        if (!conn) {
          return res.status(403).json({
            message: 'Must be connected to message alumni. Send a connection request first.',
          });
        }
      }

      const { data: created, error } = await supabase
        .from('messages')
        .insert({
          sender_id: req.user._id,
          recipient_id: recipient,
          subject,
          content,
          priority,
          reply_to: replyTo || null,
        })
        .select(MESSAGE_SELECT)
        .single();

      if (error) {
        console.error('Create message error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      await supabase.from('notifications').insert({
        title: 'New Message',
        message: `${req.user.name} sent you a message: ${subject}`,
        type: 'info',
        recipient_id: recipientUser.id,
        sender_id: req.user._id,
        related_entity: 'message',
        related_entity_id: created.id,
        action_url: `/messages/${created.id}`,
        priority,
      });

      res.status(201).json(serializeMessage(created));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   POST /api/messages/:id/reply
// @desc    Reply to a message
// @access  Private
router.post(
  '/:id/reply',
  auth,
  [
    body('content').trim().notEmpty().withMessage('Reply content is required'),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const supabase = getSupabase();
      const { data: originalMessage } = await supabase
        .from('messages')
        .select('*')
        .eq('id', req.params.id)
        .maybeSingle();

      if (!originalMessage) {
        return res.status(404).json({ message: 'Original message not found' });
      }

      if (originalMessage.recipient_id !== req.user._id && originalMessage.sender_id !== req.user._id) {
        return res.status(403).json({ message: 'Access denied' });
      }

      const { content, priority = 'medium' } = req.body;
      const recipientId =
        originalMessage.sender_id === req.user._id
          ? originalMessage.recipient_id
          : originalMessage.sender_id;

      const { data: reply, error } = await supabase
        .from('messages')
        .insert({
          sender_id: req.user._id,
          recipient_id: recipientId,
          subject: `Re: ${originalMessage.subject}`,
          content,
          priority,
          reply_to: originalMessage.id,
        })
        .select(MESSAGE_SELECT)
        .single();

      if (error) {
        console.error('Reply error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      await supabase.from('notifications').insert({
        title: 'Message Reply',
        message: `${req.user.name} replied to your message`,
        type: 'info',
        recipient_id: recipientId,
        sender_id: req.user._id,
        related_entity: 'message',
        related_entity_id: reply.id,
        action_url: `/messages/${reply.id}`,
        priority,
      });

      res.status(201).json(serializeMessage(reply));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/messages/:id/read
// @desc    Mark message as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: messageRow } = await supabase
      .from('messages')
      .select('id, recipient_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!messageRow) {
      return res.status(404).json({ message: 'Message not found' });
    }
    if (messageRow.recipient_id !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await supabase
      .from('messages')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', messageRow.id);

    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/messages/:id
// @desc    Delete message (soft delete)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: messageRow } = await supabase
      .from('messages')
      .select('id, sender_id, recipient_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!messageRow) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (messageRow.sender_id !== req.user._id && messageRow.recipient_id !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await supabase
      .from('messages')
      .update({ is_deleted: true, deleted_at: new Date().toISOString() })
      .eq('id', messageRow.id);

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
