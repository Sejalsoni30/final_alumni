const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { getSupabase } = require('../config/supabase');
const { serializeJob } = require('../utils/serializers');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

const JOB_SELECT =
  '*, posted_by_user:users!jobs_posted_by_fkey(id, name, email, role, profile), job_applications(id, user_id, status, applied_at)';

// @route   GET /api/jobs
// @desc    Get all jobs with filtering
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('type')
      .optional()
      .isIn(['full-time', 'part-time', 'internship', 'contract', 'remote'])
      .withMessage('Invalid job type'),
    query('experience')
      .optional()
      .isIn(['entry-level', 'mid-level', 'senior-level', 'executive'])
      .withMessage('Invalid experience level'),
  ],
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        type,
        experience,
        location,
        company,
        sortBy = 'createdAt',
      } = req.query;

      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;

      const sortColumnMap = {
        createdAt: 'created_at',
        applicationDeadline: 'application_deadline',
        views: 'views',
        title: 'title',
      };
      const sortColumn = sortColumnMap[sortBy] || 'created_at';

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('jobs')
        .select(JOB_SELECT, { count: 'exact' })
        .eq('is_active', true)
        .gt('application_deadline', new Date().toISOString());

      if (search) {
        const s = search.trim();
        dbQuery = dbQuery.or(
          `title.ilike.%${s}%,company.ilike.%${s}%,description.ilike.%${s}%`
        );
      }
      if (type) dbQuery = dbQuery.eq('type', type);
      if (experience) dbQuery = dbQuery.eq('experience', experience);
      if (location) dbQuery = dbQuery.ilike('location', `%${location}%`);
      if (company) dbQuery = dbQuery.ilike('company', `%${company}%`);

      const { data, count, error } = await dbQuery
        .order(sortColumn, { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Get jobs error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        jobs: (data || []).map(serializeJob),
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

// @route   GET /api/jobs/my-posted
// @desc    Get jobs posted by current user
// @access  Private (Alumni and Admin only)
router.get('/my-posted', auth, authorize('alumni', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;

    const supabase = getSupabase();
    const { data, count, error } = await supabase
      .from('jobs')
      .select(
        '*, posted_by_user:users!jobs_posted_by_fkey(id, name, email, role, profile), job_applications(id, user_id, status, applied_at, user:users!job_applications_user_id_fkey(id, name, email, role, profile))',
        { count: 'exact' }
      )
      .eq('posted_by', req.user._id)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('My posted jobs error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const total = count || 0;
    res.json({
      jobs: (data || []).map(serializeJob),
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

// @route   GET /api/jobs/stats
// @desc    Get job statistics
// @access  Private (Admin only)
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const nowIso = new Date().toISOString();

    const [{ data: jobs }, { count: totalApplications }] = await Promise.all([
      supabase.from('jobs').select('id, application_deadline').eq('is_active', true),
      supabase.from('job_applications').select('*', { count: 'exact', head: true }),
    ]);

    const rows = jobs || [];
    const activeJobs = rows.filter((j) => j.application_deadline > nowIso).length;

    res.json({
      totalJobs: rows.length,
      activeJobs,
      totalApplications: totalApplications || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get job by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: jobRow, error } = await supabase
      .from('jobs')
      .select(JOB_SELECT)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !jobRow) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await supabase
      .from('jobs')
      .update({ views: (jobRow.views || 0) + 1 })
      .eq('id', jobRow.id);
    jobRow.views = (jobRow.views || 0) + 1;

    res.json(serializeJob(jobRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs
// @desc    Create a new job
// @access  Private (Alumni and Admin only)
router.post(
  '/',
  auth,
  authorize('alumni', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('company').trim().notEmpty().withMessage('Company name is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('type')
      .isIn(['full-time', 'part-time', 'internship', 'contract', 'remote'])
      .withMessage('Invalid job type'),
    body('experience')
      .isIn(['entry-level', 'mid-level', 'senior-level', 'executive'])
      .withMessage('Invalid experience level'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('applicationDeadline').isISO8601().withMessage('Valid application deadline is required'),
    body('applicationLink').isURL().withMessage('Valid application link is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const supabase = getSupabase();
      const {
        title,
        company,
        location,
        type,
        experience,
        salary = {},
        description,
        requirements = [],
        responsibilities = [],
        skills = [],
        applicationDeadline,
        applicationLink,
      } = req.body;

      const { data: created, error } = await supabase
        .from('jobs')
        .insert({
          title,
          company,
          location,
          type,
          experience,
          salary,
          description,
          requirements,
          responsibilities,
          skills,
          application_deadline: applicationDeadline,
          application_link: applicationLink,
          posted_by: req.user._id,
        })
        .select(JOB_SELECT)
        .single();

      if (error) {
        console.error('Create job error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const { data: students } = await supabase
        .from('users')
        .select('id')
        .eq('role', 'student')
        .eq('is_active', true);

      if (students && students.length > 0) {
        await supabase.from('notifications').insert(
          students.map((student) => ({
            title: 'New Job Posted',
            message: `${req.user.name} posted a new job: ${created.title}`,
            type: 'job',
            recipient_id: student.id,
            sender_id: req.user._id,
            related_entity: 'job',
            related_entity_id: created.id,
            action_url: `/jobs/${created.id}`,
          }))
        );
      }

      res.status(201).json(serializeJob(created));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/jobs/:id
// @desc    Update job
// @access  Private (Job poster or Admin only)
router.put(
  '/:id',
  auth,
  [
    body('title').optional().trim().notEmpty().withMessage('Job title cannot be empty'),
    body('company').optional().trim().notEmpty().withMessage('Company name cannot be empty'),
    body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const supabase = getSupabase();
      const { data: existing } = await supabase
        .from('jobs')
        .select('id, posted_by')
        .eq('id', req.params.id)
        .maybeSingle();

      if (!existing) {
        return res.status(404).json({ message: 'Job not found' });
      }

      if (existing.posted_by !== req.user._id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
      }

      const b = req.body;
      const updates = {};
      if (b.title !== undefined) updates.title = b.title;
      if (b.company !== undefined) updates.company = b.company;
      if (b.location !== undefined) updates.location = b.location;
      if (b.type !== undefined) updates.type = b.type;
      if (b.experience !== undefined) updates.experience = b.experience;
      if (b.salary !== undefined) updates.salary = b.salary;
      if (b.description !== undefined) updates.description = b.description;
      if (b.requirements !== undefined) updates.requirements = b.requirements;
      if (b.responsibilities !== undefined) updates.responsibilities = b.responsibilities;
      if (b.skills !== undefined) updates.skills = b.skills;
      if (b.applicationDeadline !== undefined) updates.application_deadline = b.applicationDeadline;
      if (b.applicationLink !== undefined) updates.application_link = b.applicationLink;
      if (b.isActive !== undefined) updates.is_active = b.isActive;

      const { data: updated, error } = await supabase
        .from('jobs')
        .update(updates)
        .eq('id', req.params.id)
        .select(JOB_SELECT)
        .single();

      if (error) {
        console.error('Update job error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      res.json(serializeJob(updated));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/jobs/:id
// @desc    Delete job (soft delete)
// @access  Private (Job poster or Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: existing } = await supabase
      .from('jobs')
      .select('id, posted_by')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!existing) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (existing.posted_by !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await supabase.from('jobs').update({ is_active: false }).eq('id', req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs/:id/apply
// @desc    Apply for a job
// @access  Private (Students only)
router.post('/:id/apply', auth, authorize('student'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: jobRow } = await supabase
      .from('jobs')
      .select('id, title, posted_by, application_deadline')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!jobRow) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (new Date(jobRow.application_deadline) < new Date()) {
      return res.status(400).json({ message: 'Application deadline has passed' });
    }

    const { data: existingApp } = await supabase
      .from('job_applications')
      .select('id')
      .eq('job_id', jobRow.id)
      .eq('user_id', req.user._id)
      .maybeSingle();

    if (existingApp) {
      return res.status(400).json({ message: 'Already applied for this job' });
    }

    const { error } = await supabase.from('job_applications').insert({
      job_id: jobRow.id,
      user_id: req.user._id,
      status: 'pending',
    });

    if (error) {
      console.error('Job apply error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    await supabase.from('notifications').insert({
      title: 'New Job Application',
      message: `${req.user.name} applied for your job: ${jobRow.title}`,
      type: 'info',
      recipient_id: jobRow.posted_by,
      sender_id: req.user._id,
      related_entity: 'job',
      related_entity_id: jobRow.id,
      action_url: `/jobs/${jobRow.id}/applications`,
    });

    res.json({ message: 'Application submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
