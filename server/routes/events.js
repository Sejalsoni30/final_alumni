const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { getSupabase } = require('../config/supabase');
const { serializeEvent } = require('../utils/serializers');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

const EVENT_SELECT =
  '*, organized_by_user:users!events_organized_by_fkey(id, name, email, role, profile), event_attendees(id, user_id, registered_at, attended, user:users!event_attendees_user_id_fkey(id, name, email, role, profile))';

// @route   GET /api/events
// @desc    Get all events with filtering
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('type')
      .optional()
      .isIn(['seminar', 'workshop', 'webinar', 'meetup', 'meeting', 'conference', 'networking', 'other'])
      .withMessage('Invalid event type'),
    query('mode').optional().isIn(['online', 'offline', 'hybrid']).withMessage('Invalid event mode'),
    query('status').optional().isIn(['upcoming', 'past', 'all']).withMessage('Invalid status'),
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 10, search, type, mode, status = 'upcoming', sortBy = 'date' } =
        req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;
      const nowIso = new Date().toISOString();

      const sortColumnMap = {
        date: 'date',
        createdAt: 'created_at',
        title: 'title',
      };
      const sortColumn = sortColumnMap[sortBy] || 'date';

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('events')
        .select(EVENT_SELECT, { count: 'exact' })
        .eq('is_active', true)
        .or(`target_audience.cs.["${req.user.role}"],target_audience.cs.["all"]`);

      if (status === 'upcoming') {
        dbQuery = dbQuery.gte('date', nowIso);
      } else if (status === 'past') {
        dbQuery = dbQuery.lt('date', nowIso);
      }

      if (search) {
        const s = search.trim();
        dbQuery = dbQuery.or(`title.ilike.%${s}%,description.ilike.%${s}%,location.ilike.%${s}%`);
      }
      if (type) dbQuery = dbQuery.eq('type', type);
      if (mode) dbQuery = dbQuery.eq('mode', mode);

      const { data, count, error } = await dbQuery
        .order(sortColumn, { ascending: status === 'upcoming' })
        .range(from, to);

      if (error) {
        console.error('Get events error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        events: (data || []).map(serializeEvent),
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

// @route   GET /api/events/my-events
// @desc    Get events organized by current user
// @access  Private (Admin only)
router.get('/my-events', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'all' } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;
    const nowIso = new Date().toISOString();

    const supabase = getSupabase();
    let dbQuery = supabase
      .from('events')
      .select(EVENT_SELECT, { count: 'exact' })
      .eq('organized_by', req.user._id)
      .eq('is_active', true);

    if (status === 'upcoming') {
      dbQuery = dbQuery.gte('date', nowIso);
    } else if (status === 'past') {
      dbQuery = dbQuery.lt('date', nowIso);
    }

    const { data, count, error } = await dbQuery
      .order('date', { ascending: true })
      .range(from, to);

    if (error) {
      console.error('My events error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const total = count || 0;
    res.json({
      events: (data || []).map(serializeEvent),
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

// @route   GET /api/events/stats
// @desc    Get event statistics
// @access  Private (Admin only)
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('events')
      .select('date')
      .eq('is_active', true);

    if (error) {
      console.error('Event stats error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const nowIso = new Date().toISOString();
    const rows = data || [];
    const upcomingEvents = rows.filter((e) => e.date >= nowIso).length;
    const pastEvents = rows.length - upcomingEvents;

    res.json({
      totalEvents: rows.length,
      upcomingEvents,
      pastEvents,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/events/my-registrations
// @desc    Get events user is registered for
// @access  Private
router.get('/my-registrations', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'upcoming' } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;
    const nowIso = new Date().toISOString();

    const supabase = getSupabase();
    const { data: regRows } = await supabase
      .from('event_attendees')
      .select('event_id')
      .eq('user_id', req.user._id);

    const eventIds = (regRows || []).map((r) => r.event_id);
    if (eventIds.length === 0) {
      return res.json({
        events: [],
        pagination: { page: pageNum, limit: limitNum, total: 0, pages: 0 },
      });
    }

    let dbQuery = supabase
      .from('events')
      .select(EVENT_SELECT, { count: 'exact' })
      .in('id', eventIds)
      .eq('is_active', true);

    if (status === 'upcoming') dbQuery = dbQuery.gte('date', nowIso);
    else if (status === 'past') dbQuery = dbQuery.lt('date', nowIso);

    const { data, count, error } = await dbQuery
      .order('date', { ascending: true })
      .range(from, to);

    if (error) {
      console.error('My registrations error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const total = count || 0;
    res.json({
      events: (data || []).map(serializeEvent),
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

// @route   GET /api/events/:id
// @desc    Get event by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: eventRow, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !eventRow) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const audience = eventRow.target_audience || ['all'];
    if (!audience.includes(req.user.role) && !audience.includes('all')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(serializeEvent(eventRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/events
// @desc    Create a new event
// @access  Private (Admin only)
router.post(
  '/',
  auth,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Event title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('date').isISO8601().withMessage('Valid event date is required'),
    body('time').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format is HH:MM'),
    body('duration').isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('type')
      .isIn(['seminar', 'workshop', 'webinar', 'meetup', 'meeting', 'conference', 'networking', 'other'])
      .withMessage('Invalid event type'),
    body('mode').isIn(['online', 'offline', 'hybrid']).withMessage('Invalid event mode'),
    body('maxParticipants').isInt({ min: 1, max: 1000 }).withMessage('Max participants must be between 1 and 1000'),
    body('registrationDeadline').isISO8601().withMessage('Valid registration deadline is required'),
    body('targetAudience').isArray().withMessage('Target audience must be an array'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const b = req.body;
      const supabase = getSupabase();
      const { data: created, error } = await supabase
        .from('events')
        .insert({
          title: b.title,
          description: b.description,
          date: b.date,
          time: b.time,
          duration: b.duration,
          location: b.location,
          type: b.type,
          mode: b.mode,
          max_participants: b.maxParticipants,
          registration_deadline: b.registrationDeadline,
          registration_link: b.registrationLink || null,
          agenda: b.agenda || [],
          speakers: b.speakers || [],
          report: b.report || null,
          target_audience: b.targetAudience,
          organized_by: req.user._id,
          images: b.images || [],
          tags: b.tags || [],
        })
        .select(EVENT_SELECT)
        .single();

      if (error) {
        console.error('Create event error:', error);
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
        await supabase.from('notifications').insert(
          users.map((u) => ({
            title: 'New Event Posted',
            message: `${req.user.name} posted a new event: ${created.title}`,
            type: 'event',
            recipient_id: u.id,
            sender_id: req.user._id,
            related_entity: 'event',
            related_entity_id: created.id,
            action_url: `/events/${created.id}`,
          }))
        );
      }

      res.status(201).json(serializeEvent(created));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Private (Admin only)
router.put(
  '/:id',
  auth,
  authorize('admin'),
  [
    body('title').optional().trim().notEmpty().withMessage('Event title cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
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
      if (b.description !== undefined) updates.description = b.description;
      if (b.date !== undefined) updates.date = b.date;
      if (b.time !== undefined) updates.time = b.time;
      if (b.duration !== undefined) updates.duration = b.duration;
      if (b.location !== undefined) updates.location = b.location;
      if (b.type !== undefined) updates.type = b.type;
      if (b.mode !== undefined) updates.mode = b.mode;
      if (b.maxParticipants !== undefined) updates.max_participants = b.maxParticipants;
      if (b.registrationDeadline !== undefined) updates.registration_deadline = b.registrationDeadline;
      if (b.registrationLink !== undefined) updates.registration_link = b.registrationLink;
      if (b.agenda !== undefined) updates.agenda = b.agenda;
      if (b.speakers !== undefined) updates.speakers = b.speakers;
      if (b.report !== undefined) updates.report = b.report;
      if (b.targetAudience !== undefined) updates.target_audience = b.targetAudience;
      if (b.isActive !== undefined) updates.is_active = b.isActive;
      if (b.isCompleted !== undefined) updates.is_completed = b.isCompleted;
      if (b.tags !== undefined) updates.tags = b.tags;

      const supabase = getSupabase();
      const { data: updated, error } = await supabase
        .from('events')
        .update(updates)
        .eq('id', req.params.id)
        .select(EVENT_SELECT)
        .maybeSingle();

      if (error) {
        console.error('Update event error:', error);
        return res.status(500).json({ message: 'Server error' });
      }
      if (!updated) {
        return res.status(404).json({ message: 'Event not found' });
      }

      res.json(serializeEvent(updated));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/events/:id
// @desc    Delete event (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('events')
      .update({ is_active: false })
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error || !data) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/events/:id/register
// @desc    Register for an event
// @access  Private
router.post('/:id/register', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: eventRow } = await supabase
      .from('events')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!eventRow) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const audience = eventRow.target_audience || ['all'];
    if (!audience.includes(req.user.role) && !audience.includes('all')) {
      return res.status(403).json({ message: 'You are not eligible for this event' });
    }

    if (new Date(eventRow.registration_deadline) < new Date()) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    if (eventRow.max_participants && eventRow.current_participants >= eventRow.max_participants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    const { data: existingReg } = await supabase
      .from('event_attendees')
      .select('id')
      .eq('event_id', eventRow.id)
      .eq('user_id', req.user._id)
      .maybeSingle();

    if (existingReg) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    const { error: regErr } = await supabase.from('event_attendees').insert({
      event_id: eventRow.id,
      user_id: req.user._id,
    });
    if (regErr) {
      console.error('Event register error:', regErr);
      return res.status(500).json({ message: 'Server error' });
    }

    await supabase
      .from('events')
      .update({ current_participants: (eventRow.current_participants || 0) + 1 })
      .eq('id', eventRow.id);

    await supabase.from('notifications').insert({
      title: 'New Event Registration',
      message: `${req.user.name} registered for your event: ${eventRow.title}`,
      type: 'info',
      recipient_id: eventRow.organized_by,
      sender_id: req.user._id,
      related_entity: 'event',
      related_entity_id: eventRow.id,
      action_url: `/events/${eventRow.id}/attendees`,
    });

    res.json({ message: 'Successfully registered for the event' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/events/:id/unregister
// @desc    Unregister from an event
// @access  Private
router.post('/:id/unregister', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: eventRow } = await supabase
      .from('events')
      .select('id, current_participants')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!eventRow) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const { data: deleted, error } = await supabase
      .from('event_attendees')
      .delete()
      .eq('event_id', eventRow.id)
      .eq('user_id', req.user._id)
      .select('id');

    if (error || !deleted || deleted.length === 0) {
      return res.status(400).json({ message: 'You are not registered for this event' });
    }

    await supabase
      .from('events')
      .update({ current_participants: Math.max(0, (eventRow.current_participants || 1) - 1) })
      .eq('id', eventRow.id);

    res.json({ message: 'Successfully unregistered from the event' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
