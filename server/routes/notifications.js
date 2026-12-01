const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { getSupabase } = require('../config/supabase');
const { serializeNotification } = require('../utils/serializers');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

const NOTIF_SELECT =
  '*, sender_user:users!notifications_sender_id_fkey(id, name, email, role, profile), recipient_user:users!notifications_recipient_id_fkey(id, name, email, role, profile)';

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('type')
      .optional()
      .isIn(['info', 'success', 'warning', 'error', 'job', 'event', 'notice', 'connection_request'])
      .withMessage('Invalid type'),
    query('isRead').optional().isBoolean().withMessage('isRead must be a boolean'),
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 10, type, isRead } = req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('notifications')
        .select(NOTIF_SELECT, { count: 'exact' })
        .eq('recipient_id', req.user._id);

      if (type) dbQuery = dbQuery.eq('type', type);
      if (isRead !== undefined) dbQuery = dbQuery.eq('is_read', isRead === 'true');

      const [{ data, count, error }, { count: unreadCount }] = await Promise.all([
        dbQuery.order('created_at', { ascending: false }).range(from, to),
        supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('recipient_id', req.user._id)
          .eq('is_read', false),
      ]);

      if (error) {
        console.error('Get notifications error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        notifications: (data || []).map(serializeNotification),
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

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('recipient_id', req.user._id)
      .eq('is_read', false);

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/notifications/:id
// @desc    Get notification by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: notifRow, error } = await supabase
      .from('notifications')
      .select(NOTIF_SELECT)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !notifRow) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (notifRow.recipient_id !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(serializeNotification(notifRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: notifRow } = await supabase
      .from('notifications')
      .select('id, recipient_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!notifRow) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    if (notifRow.recipient_id !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notifRow.id);

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/notifications
// @desc    Create a new notification
// @access  Private (Admin only)
router.post(
  '/',
  auth,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
    body('type')
      .isIn(['info', 'success', 'warning', 'error', 'job', 'event', 'notice'])
      .withMessage('Invalid type'),
    body('recipient').isUUID().withMessage('Valid recipient ID is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, message, type, recipient, priority = 'medium', actionUrl = null } = req.body;
      const supabase = getSupabase();

      const { data: created, error } = await supabase
        .from('notifications')
        .insert({
          title,
          message,
          type,
          recipient_id: recipient,
          sender_id: req.user._id,
          priority,
          action_url: actionUrl,
        })
        .select(NOTIF_SELECT)
        .single();

      if (error) {
        console.error('Create notification error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(201).json(serializeNotification(created));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   POST /api/notifications/broadcast
// @desc    Send broadcast notification to multiple users
// @access  Private (Admin only)
router.post(
  '/broadcast',
  auth,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
    body('type')
      .isIn(['info', 'success', 'warning', 'error', 'job', 'event', 'notice'])
      .withMessage('Invalid type'),
    body('targetAudience').isArray().withMessage('Target audience must be an array'),
    body('targetAudience.*')
      .isIn(['student', 'alumni', 'admin'])
      .withMessage('Invalid target audience'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, message, type, targetAudience, priority = 'medium', actionUrl = null } = req.body;
      const supabase = getSupabase();

      const { data: users } = await supabase
        .from('users')
        .select('id')
        .in('role', targetAudience)
        .eq('is_active', true);

      const list = users || [];
      if (list.length > 0) {
        const { error } = await supabase.from('notifications').insert(
          list.map((u) => ({
            title,
            message,
            type,
            recipient_id: u.id,
            sender_id: req.user._id,
            priority,
            action_url: actionUrl,
          }))
        );
        if (error) {
          console.error('Broadcast notification error:', error);
          return res.status(500).json({ message: 'Server error' });
        }
      }

      res.json({
        message: `Broadcast notification sent to ${list.length} users`,
        sentCount: list.length,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: notifRow } = await supabase
      .from('notifications')
      .select('id, recipient_id, sender_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!notifRow) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (notifRow.recipient_id !== req.user._id && notifRow.sender_id !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await supabase.from('notifications').delete().eq('id', notifRow.id);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
