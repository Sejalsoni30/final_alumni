const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { getSupabase } = require('../config/supabase');
const { serializeNotice } = require('../utils/serializers');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

const NOTICE_SELECT = '*, author_user:users!notices_author_id_fkey(id, name, email, role, profile)';

// @route   GET /api/notices
// @desc    Get all notices with filtering
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('category')
      .optional()
      .isIn(['academic', 'placement', 'general', 'urgent', 'achievement', 'reminder'])
      .withMessage('Invalid category'),
    query('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Invalid priority'),
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 10, search, category, priority, sortBy = 'publishDate' } = req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const nowIso = new Date().toISOString();

      const sortColumnMap = {
        publishDate: 'publish_date',
        createdAt: 'created_at',
        views: 'views',
        title: 'title',
      };
      const sortColumn = sortColumnMap[sortBy] || 'publish_date';

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('notices')
        .select(NOTICE_SELECT)
        .eq('is_active', true)
        .or(`target_audience.cs.["${req.user.role}"],target_audience.cs.["all"]`);

      if (category) dbQuery = dbQuery.eq('category', category);
      if (priority) dbQuery = dbQuery.eq('priority', priority);

      const { data, error } = await dbQuery
        .order('is_pinned', { ascending: false })
        .order(sortColumn, { ascending: false });

      if (error) {
        console.error('Get notices error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const s = search ? search.trim().toLowerCase() : '';
      const filtered = (data || []).filter((n) => {
        if (n.expiry_date && n.expiry_date <= nowIso) return false;
        if (s) {
          const matchTitle = (n.title || '').toLowerCase().includes(s);
          const matchContent = (n.content || '').toLowerCase().includes(s);
          if (!matchTitle && !matchContent) return false;
        }
        return true;
      });

      const total = filtered.length;
      const start = (pageNum - 1) * limitNum;
      const paged = filtered.slice(start, start + limitNum);

      res.json({
        notices: paged.map(serializeNotice),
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

// @route   GET /api/notices/stats
// @desc    Get notice statistics
// @access  Private (Admin only)
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('notices')
      .select('category, priority, is_pinned, views, expiry_date')
      .eq('is_active', true);

    if (error) {
      console.error('Notice stats error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const nowIso = new Date().toISOString();
    const rows = data || [];
    const byCategory = {};
    let activeNotices = 0;
    let pinnedNotices = 0;
    let urgentNotices = 0;

    rows.forEach((n) => {
      if (!byCategory[n.category]) {
        byCategory[n.category] = { _id: n.category, count: 0, totalViews: 0, pinnedCount: 0 };
      }
      byCategory[n.category].count += 1;
      byCategory[n.category].totalViews += n.views || 0;
      if (n.is_pinned) {
        pinnedNotices += 1;
        byCategory[n.category].pinnedCount += 1;
      }
      if (!n.expiry_date || n.expiry_date > nowIso) activeNotices += 1;
      if (n.priority === 'urgent') urgentNotices += 1;
    });

    res.json({
      totalNotices: rows.length,
      activeNotices,
      pinnedNotices,
      urgentNotices,
      categoryStats: Object.values(byCategory),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/notices/my-notices
// @desc    Get notices posted by current user
// @access  Private (Admin only)
router.get('/my-notices', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'all' } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;

    const supabase = getSupabase();
    let dbQuery = supabase
      .from('notices')
      .select(NOTICE_SELECT, { count: 'exact' })
      .eq('author_id', req.user._id);

    if (status === 'active') dbQuery = dbQuery.eq('is_active', true);
    else if (status === 'inactive') dbQuery = dbQuery.eq('is_active', false);

    const { data, count, error } = await dbQuery
      .order('publish_date', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('My notices error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const total = count || 0;
    res.json({
      notices: (data || []).map(serializeNotice),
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
});

// @route   GET /api/notices/:id
// @desc    Get notice by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: noticeRow, error } = await supabase
      .from('notices')
      .select(NOTICE_SELECT)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !noticeRow) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    const audience = noticeRow.target_audience || ['all'];
    if (!audience.includes(req.user.role) && !audience.includes('all')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!noticeRow.is_active || (noticeRow.expiry_date && new Date(noticeRow.expiry_date) <= new Date())) {
      return res.status(404).json({ message: 'Notice is no longer active' });
    }

    await supabase
      .from('notices')
      .update({ views: (noticeRow.views || 0) + 1 })
      .eq('id', noticeRow.id);
    noticeRow.views = (noticeRow.views || 0) + 1;

    res.json(serializeNotice(noticeRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/notices
// @desc    Create a new notice
// @access  Private (Admin only)
router.post(
  '/',
  auth,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Notice title is required'),
    body('content').trim().notEmpty().withMessage('Notice content is required'),
    body('category')
      .isIn(['academic', 'placement', 'general', 'urgent', 'achievement', 'reminder'])
      .withMessage('Invalid category'),
    body('priority').isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
    body('targetAudience').isArray().withMessage('Target audience must be an array'),
    body('targetAudience.*')
      .isIn(['student', 'alumni', 'admin', 'all'])
      .withMessage('Invalid target audience'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const b = req.body;
      const supabase = getSupabase();
      const publishDate =
        b.publishDate && new Date(b.publishDate) <= new Date()
          ? b.publishDate
          : new Date().toISOString();

      const { data: created, error } = await supabase
        .from('notices')
        .insert({
          title: b.title,
          content: b.content,
          category: b.category,
          priority: b.priority,
          target_audience: b.targetAudience,
          author_id: req.user._id,
          attachments: b.attachments || [],
          publish_date: publishDate,
          expiry_date: b.expiryDate || null,
          is_pinned: Boolean(b.isPinned),
          tags: b.tags || [],
        })
        .select(NOTICE_SELECT)
        .single();

      if (error) {
        console.error('Create notice error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const rolesToNotify = b.targetAudience.includes('all')
        ? ['student', 'alumni']
        : b.targetAudience;

      const { data: users } = await supabase
        .from('users')
        .select('id')
        .in('role', rolesToNotify)
        .eq('is_active', true);

      if (users && users.length > 0) {
        const notifPriority = b.priority === 'urgent' ? 'high' : b.priority;
        await supabase.from('notifications').insert(
          users.map((u) => ({
            title: 'New Notice Posted',
            message: `${req.user.name} posted a new notice: ${created.title}`,
            type: 'notice',
            recipient_id: u.id,
            sender_id: req.user._id,
            related_entity: 'notice',
            related_entity_id: created.id,
            action_url: `/notices/${created.id}`,
            priority: ['low', 'medium', 'high'].includes(notifPriority) ? notifPriority : 'medium',
          }))
        );
      }

      res.status(201).json(serializeNotice(created));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/notices/:id
// @desc    Update notice
// @access  Private (Admin only)
router.put(
  '/:id',
  auth,
  authorize('admin'),
  [
    body('title').optional().trim().notEmpty().withMessage('Notice title cannot be empty'),
    body('content').optional().trim().notEmpty().withMessage('Notice content cannot be empty'),
    body('category')
      .optional()
      .isIn(['academic', 'placement', 'general', 'urgent', 'achievement', 'reminder'])
      .withMessage('Invalid category'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('Invalid priority'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const b = req.body;
      const updates = {};
      if (b.title !== undefined) updates.title = b.title;
      if (b.content !== undefined) updates.content = b.content;
      if (b.category !== undefined) updates.category = b.category;
      if (b.priority !== undefined) updates.priority = b.priority;
      if (b.targetAudience !== undefined) updates.target_audience = b.targetAudience;
      if (b.expiryDate !== undefined) updates.expiry_date = b.expiryDate;
      if (b.isActive !== undefined) updates.is_active = b.isActive;
      if (b.isPinned !== undefined) updates.is_pinned = b.isPinned;
      if (b.tags !== undefined) updates.tags = b.tags;

      const supabase = getSupabase();
      const { data: updated, error } = await supabase
        .from('notices')
        .update(updates)
        .eq('id', req.params.id)
        .select(NOTICE_SELECT)
        .maybeSingle();

      if (error) {
        console.error('Update notice error:', error);
        return res.status(500).json({ message: 'Server error' });
      }
      if (!updated) {
        return res.status(404).json({ message: 'Notice not found' });
      }

      res.json(serializeNotice(updated));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/notices/:id
// @desc    Delete notice (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('notices')
      .update({ is_active: false })
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error || !data) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    res.json({ message: 'Notice deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notices/:id/pin
// @desc    Pin/unpin notice
// @access  Private (Admin only)
router.put('/:id/pin', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: existing } = await supabase
      .from('notices')
      .select('id, is_pinned')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!existing) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    const nextPinned = !existing.is_pinned;
    await supabase.from('notices').update({ is_pinned: nextPinned }).eq('id', existing.id);

    res.json({
      message: `Notice ${nextPinned ? 'pinned' : 'unpinned'} successfully`,
      isPinned: nextPinned,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
