const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { getSupabase } = require('../config/supabase');
const { serializeMOU } = require('../utils/serializers');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

const MOU_SELECT = '*, added_by_user:users!mous_added_by_fkey(id, name, email, role, profile)';

// @route   GET /api/mou
// @desc    Get all MOUs with filtering
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('category')
      .optional()
      .isIn(['academic', 'research', 'industry', 'international', 'training', 'other'])
      .withMessage('Invalid category'),
    query('status')
      .optional()
      .isIn(['active', 'expired', 'pending', 'terminated'])
      .withMessage('Invalid status'),
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 10, search, category, status, sortBy = 'createdAt' } = req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;

      const sortColumnMap = {
        createdAt: 'created_at',
        endDate: 'end_date',
        startDate: 'start_date',
        views: 'views',
        title: 'title',
      };
      const sortColumn = sortColumnMap[sortBy] || 'created_at';

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('mous')
        .select(MOU_SELECT, { count: 'exact' })
        .eq('is_active', true);

      if (search) {
        const s = search.trim();
        dbQuery = dbQuery.or(
          `title.ilike.%${s}%,partner_organization.ilike.%${s}%,description.ilike.%${s}%`
        );
      }
      if (category) dbQuery = dbQuery.eq('category', category);
      if (status) dbQuery = dbQuery.eq('status', status);

      const { data, count, error } = await dbQuery
        .order(sortColumn, { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Get MOUs error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        mous: (data || []).map(serializeMOU),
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

// @route   GET /api/mou/stats
// @desc    Get MOU statistics
// @access  Private (Admin only)
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('mous')
      .select('category, status, end_date')
      .eq('is_active', true);

    if (error) {
      console.error('MOU stats error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const nowIso = new Date().toISOString();
    const rows = data || [];
    const byCategory = {};
    let activeMOUs = 0;
    let expiredMOUs = 0;

    rows.forEach((m) => {
      if (!byCategory[m.category]) {
        byCategory[m.category] = { _id: m.category, count: 0, activeCount: 0 };
      }
      byCategory[m.category].count += 1;
      const isCurrentlyActive = m.status === 'active' && m.end_date > nowIso;
      if (isCurrentlyActive) {
        activeMOUs += 1;
        byCategory[m.category].activeCount += 1;
      } else if (m.status === 'expired' || m.end_date <= nowIso) {
        expiredMOUs += 1;
      }
    });

    res.json({
      totalMOUs: rows.length,
      activeMOUs,
      expiredMOUs,
      categoryStats: Object.values(byCategory),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/mou/:id
// @desc    Get MOU by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: mouRow, error } = await supabase
      .from('mous')
      .select(MOU_SELECT)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !mouRow) {
      return res.status(404).json({ message: 'MOU not found' });
    }

    await supabase
      .from('mous')
      .update({ views: (mouRow.views || 0) + 1 })
      .eq('id', mouRow.id);
    mouRow.views = (mouRow.views || 0) + 1;

    res.json(serializeMOU(mouRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/mou
// @desc    Create a new MOU
// @access  Private (Admin only)
router.post(
  '/',
  auth,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('MOU title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('partnerOrganization').trim().notEmpty().withMessage('Partner organization is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('documentUrl').isURL().withMessage('Valid document URL is required'),
    body('category')
      .isIn(['academic', 'research', 'industry', 'international', 'training', 'other'])
      .withMessage('Invalid category'),
    body('contactPerson.name').trim().notEmpty().withMessage('Contact person name is required'),
    body('contactPerson.email').isEmail().withMessage('Valid contact person email is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        title,
        description,
        partnerOrganization,
        startDate,
        endDate,
        documentUrl,
        category,
        status = 'active',
        contactPerson,
        benefits = [],
        objectives = [],
      } = req.body;

      const supabase = getSupabase();
      const { data: created, error } = await supabase
        .from('mous')
        .insert({
          title,
          description,
          partner_organization: partnerOrganization,
          start_date: startDate,
          end_date: endDate,
          document_url: documentUrl,
          category,
          status,
          contact_person: contactPerson,
          benefits,
          objectives,
          added_by: req.user._id,
        })
        .select(MOU_SELECT)
        .single();

      if (error) {
        console.error('Create MOU error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      res.status(201).json(serializeMOU(created));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/mou/:id
// @desc    Update MOU
// @access  Private (Admin only)
router.put(
  '/:id',
  auth,
  authorize('admin'),
  [
    body('title').optional().trim().notEmpty().withMessage('MOU title cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('partnerOrganization')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Partner organization cannot be empty'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const supabase = getSupabase();
      const b = req.body;
      const updates = {};
      if (b.title !== undefined) updates.title = b.title;
      if (b.description !== undefined) updates.description = b.description;
      if (b.partnerOrganization !== undefined) updates.partner_organization = b.partnerOrganization;
      if (b.startDate !== undefined) updates.start_date = b.startDate;
      if (b.endDate !== undefined) updates.end_date = b.endDate;
      if (b.documentUrl !== undefined) updates.document_url = b.documentUrl;
      if (b.category !== undefined) updates.category = b.category;
      if (b.status !== undefined) updates.status = b.status;
      if (b.contactPerson !== undefined) updates.contact_person = b.contactPerson;
      if (b.benefits !== undefined) updates.benefits = b.benefits;
      if (b.objectives !== undefined) updates.objectives = b.objectives;
      if (b.isActive !== undefined) updates.is_active = b.isActive;

      const { data: updated, error } = await supabase
        .from('mous')
        .update(updates)
        .eq('id', req.params.id)
        .select(MOU_SELECT)
        .maybeSingle();

      if (error) {
        console.error('Update MOU error:', error);
        return res.status(500).json({ message: 'Server error' });
      }
      if (!updated) {
        return res.status(404).json({ message: 'MOU not found' });
      }

      res.json(serializeMOU(updated));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/mou/:id
// @desc    Delete MOU (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('mous')
      .update({ is_active: false })
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error) {
      console.error('Delete MOU error:', error);
      return res.status(500).json({ message: 'Server error' });
    }
    if (!data) {
      return res.status(404).json({ message: 'MOU not found' });
    }

    res.json({ message: 'MOU deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
