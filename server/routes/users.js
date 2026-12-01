const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { isFirebaseAdminConfigured, getFirebaseAuth } = require('../config/firebaseAdmin');
const { getSupabase } = require('../config/supabase');
const { serializeUser, serializeUserSummary } = require('../utils/serializers');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (with filtering)
// @access  Private
router.get(
  '/',
  auth,
  [
    query('role').optional().isIn(['student', 'alumni', 'admin']).withMessage('Invalid role'),
    query('graduationYear')
      .optional({ checkFalsy: true })
      .isInt({ min: 1950, max: 2030 })
      .withMessage('Graduation year must be valid'),
    query('branch').optional().trim(),
    query('school').optional().trim(),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  ],
  async (req, res) => {
    try {
      const { role, page = 1, limit = 10, search, graduationYear, branch, school } = req.query;
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);
      const from = (pageNum - 1) * limitNum;
      const to = from + limitNum - 1;

      const supabase = getSupabase();
      let dbQuery = supabase
        .from('users')
        .select('*', { count: 'exact' })
        .eq('is_active', true);

      if (req.user.role !== 'admin') {
        if (role && ['student', 'alumni'].includes(role)) {
          dbQuery = dbQuery.eq('role', role);
        } else {
          dbQuery = dbQuery.in('role', ['student', 'alumni']);
        }
      } else if (role) {
        dbQuery = dbQuery.eq('role', role);
      }

      if (search) {
        const s = search.trim();
        dbQuery = dbQuery.or(
          `name.ilike.%${s}%,email.ilike.%${s}%,profile->>currentCompany.ilike.%${s}%,profile->>branch.ilike.%${s}%,profile->>school.ilike.%${s}%`
        );
      }

      if (graduationYear) {
        dbQuery = dbQuery.eq('profile->>graduationYear', String(graduationYear));
      }
      if (branch) {
        dbQuery = dbQuery.ilike('profile->>branch', `%${branch}%`);
      }
      if (school) {
        dbQuery = dbQuery.ilike('profile->>school', `%${school}%`);
      }

      const { data, count, error } = await dbQuery
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Fetch users error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      const total = count || 0;
      res.json({
        users: (data || []).map(serializeUser),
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

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private (Admin only)
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const { data: activeUsers, error } = await supabase
      .from('users')
      .select('role, last_login, created_at')
      .eq('is_active', true);

    if (error) {
      console.error('Stats error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const rows = activeUsers || [];
    const roleMap = { student: 0, alumni: 0, admin: 0 };
    const recentRoleMap = { student: 0, alumni: 0, admin: 0 };
    let recentUsers = 0;
    let activeSessions = 0;

    rows.forEach((u) => {
      if (roleMap[u.role] !== undefined) roleMap[u.role] += 1;
      if (u.created_at >= thirtyDaysAgo) recentUsers += 1;
      if (u.last_login && u.last_login >= thirtyDaysAgo) {
        activeSessions += 1;
        if (recentRoleMap[u.role] !== undefined) recentRoleMap[u.role] += 1;
      }
    });

    const roleStats = Object.entries(roleMap)
      .filter(([, count]) => count > 0)
      .map(([role, count]) => ({ _id: role, count }));

    res.json({
      totalUsers: rows.length,
      recentUsers,
      activeSessions,
      roleStats,
      roleCounts: roleMap,
      recentRoleCounts: recentRoleMap,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/activity/logins
// @desc    Get login activity logs (for admins)
// @access  Private (Admin only)
router.get('/activity/logins', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, role = '', days = 30 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;
    const startDate = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000).toISOString();

    const supabase = getSupabase();
    let dbQuery = supabase
      .from('users')
      .select('id, name, email, role, last_login, created_at, profile', { count: 'exact' })
      .eq('is_active', true)
      .gte('last_login', startDate);

    if (role && ['student', 'alumni'].includes(role)) {
      dbQuery = dbQuery.eq('role', role);
    }

    const { data, count, error } = await dbQuery
      .order('last_login', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Login activity error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const total = count || 0;
    res.json({
      logins: (data || []).map(serializeUser),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Login activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/connections
// @desc    Get user's connections
// @access  Private
router.get('/connections', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('connections')
      .select(
        'id, requester_id, recipient_id, status, requested_at, accepted_at, requester:users!connections_requester_id_fkey(id, name, email, role, profile), recipient:users!connections_recipient_id_fkey(id, name, email, role, profile)'
      )
      .or(`requester_id.eq.${req.user._id},recipient_id.eq.${req.user._id}`);

    if (error) {
      console.error('Get connections error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const connections = (data || []).map((row) => {
      const otherUser = row.requester_id === req.user._id ? row.recipient : row.requester;
      return {
        user: serializeUserSummary(otherUser),
        status: row.status,
        requestedAt: row.requested_at,
        acceptedAt: row.accepted_at,
      };
    });

    res.json({ connections });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/connections/pending
// @desc    Get pending connection requests for alumni
// @access  Private (alumni)
router.get('/connections/pending', auth, authorize('alumni'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('connections')
      .select(
        'id, requester_id, status, note, requested_at, requester:users!connections_requester_id_fkey(id, name, email, role, profile, is_active)'
      )
      .eq('recipient_id', req.user._id)
      .eq('status', 'pending')
      .order('requested_at', { ascending: false });

    if (error) {
      console.error('Pending connections error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    const requests = (data || [])
      .filter((row) => row.requester && row.requester.is_active !== false)
      .map((row) => ({
        _id: row.requester.id,
        student: serializeUserSummary(row.requester),
        requestedAt: row.requested_at,
        note: row.note || '',
      }));

    res.json({ requests });
  } catch (error) {
    console.error('Pending connections error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/:id/connect
// @desc    Send connection request (student -> alumni)
// @access  Private
router.post(
  '/:id/connect',
  auth,
  [body('message').optional().trim().notEmpty().withMessage('Message cannot be empty if provided')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      if (req.user.role !== 'student') {
        return res.status(403).json({ message: 'Only students can send connection requests' });
      }

      const targetId = req.params.id;
      const { message } = req.body;
      const supabase = getSupabase();

      const { data: targetUser } = await supabase
        .from('users')
        .select('id, role, is_active')
        .eq('id', targetId)
        .maybeSingle();

      if (!targetUser || targetUser.role !== 'alumni') {
        return res.status(400).json({ message: 'Can only connect with alumni' });
      }
      if (!targetUser.is_active) {
        return res.status(400).json({ message: 'Target user is not active' });
      }

      const { data: existing } = await supabase
        .from('connections')
        .select('id, status')
        .eq('requester_id', req.user._id)
        .eq('recipient_id', targetId)
        .maybeSingle();

      if (existing && ['pending', 'accepted'].includes(existing.status)) {
        return res.status(400).json({ message: 'Connection request already exists or accepted' });
      }

      if (existing) {
        await supabase
          .from('connections')
          .update({
            status: 'pending',
            note: message || '',
            requested_at: new Date().toISOString(),
            accepted_at: null,
          })
          .eq('id', existing.id);
      } else {
        const { error: insertErr } = await supabase.from('connections').insert({
          requester_id: req.user._id,
          recipient_id: targetId,
          status: 'pending',
          note: message || '',
        });
        if (insertErr) {
          console.error('Create connection error:', insertErr);
          return res.status(500).json({ message: 'Server error' });
        }
      }

      await supabase.from('notifications').insert({
        title: 'Connection Request',
        message: `${req.user.name} wants to connect with you${message ? `: ${message}` : ''}`,
        type: 'connection_request',
        recipient_id: targetId,
        sender_id: req.user._id,
        related_entity: 'connection',
        related_entity_id: req.user._id,
        action_url: `/connections`,
        priority: 'medium',
      });

      res.status(201).json({ message: 'Connection request sent' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   GET /api/users/:id/connection-status
// @desc    Get connection status with specific user
// @access  Private
router.get('/:id/connection-status', auth, async (req, res) => {
  try {
    const targetId = req.params.id;
    const supabase = getSupabase();

    const { data: connection } = await supabase
      .from('connections')
      .select('status, requested_at, accepted_at')
      .or(
        `and(requester_id.eq.${req.user._id},recipient_id.eq.${targetId}),and(requester_id.eq.${targetId},recipient_id.eq.${req.user._id})`
      )
      .maybeSingle();

    if (!connection) {
      return res.json({ status: 'none' });
    }

    res.json({
      status: connection.status,
      requestedAt: connection.requested_at,
      acceptedAt: connection.accepted_at,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/connections/:targetId/accept
// @desc    Accept/reject connection request (alumni only)
// @access  Private (alumni)
router.put(
  '/connections/:targetId/accept',
  auth,
  authorize('alumni'),
  [body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { status } = req.body;
      const targetId = req.params.targetId;
      const supabase = getSupabase();

      const { data: pendingConn } = await supabase
        .from('connections')
        .select('id')
        .eq('requester_id', targetId)
        .eq('recipient_id', req.user._id)
        .eq('status', 'pending')
        .maybeSingle();

      if (!pendingConn) {
        return res.status(400).json({ message: 'No pending connection request found' });
      }

      const { error: updateError } = await supabase
        .from('connections')
        .update({
          status,
          accepted_at: status === 'accepted' ? new Date().toISOString() : null,
        })
        .eq('id', pendingConn.id);

      if (updateError) {
        console.error('Accept connection error:', updateError);
        return res.status(500).json({ message: 'Server error' });
      }

      await supabase.from('notifications').insert({
        title: status === 'accepted' ? 'Connection Accepted' : 'Connection Rejected',
        message: `${req.user.name} ${status === 'accepted' ? 'accepted' : 'rejected'} your connection request`,
        type: status === 'accepted' ? 'success' : 'info',
        recipient_id: targetId,
        sender_id: req.user._id,
        related_entity: 'connection',
        related_entity_id: req.user._id,
        action_url: `/alumni`,
        priority: 'medium',
      });

      res.json({ message: `Connection ${status}` });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   PUT /api/users/password
// @desc    Update password in Firebase Auth via Firebase Admin
// @access  Private
router.put(
  '/password',
  auth,
  [
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      if (!req.user.firebaseUid) {
        return res.status(400).json({ message: 'Firebase account not linked' });
      }

      await getFirebaseAuth().updateUser(req.user.firebaseUid, {
        password: req.body.newPassword,
      });

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Password update error:', error);
      res.status(500).json({ message: 'Failed to update password' });
    }
  }
);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: userRow, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !userRow) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (
      req.user.role !== 'admin' &&
      req.user._id !== userRow.id &&
      userRow.role === 'admin'
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(serializeUser(userRow));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user (Admin only)
// @access  Private (Admin only)
router.put(
  '/:id',
  auth,
  authorize('admin'),
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Please enter a valid email'),
    body('role').optional().isIn(['student', 'alumni', 'admin']).withMessage('Invalid role'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const supabase = getSupabase();
      const { data: existing } = await supabase
        .from('users')
        .select('*')
        .eq('id', req.params.id)
        .maybeSingle();

      if (!existing) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { name, email, role, isActive, profile } = req.body;
      const updates = {};
      if (name) updates.name = name;
      if (email) updates.email = email;
      if (role) updates.role = role;
      if (isActive !== undefined) updates.is_active = isActive;
      if (profile) updates.profile = { ...(existing.profile || {}), ...profile };

      const { data: updated, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', req.params.id)
        .select('*')
        .single();

      if (error) {
        console.error('Admin update user error:', error);
        return res.status(500).json({ message: 'Server error' });
      }

      // Sync activation / displayName to Firebase Auth if linked
      if (existing.firebase_uid && isFirebaseAdminConfigured()) {
        try {
          await getFirebaseAuth().updateUser(existing.firebase_uid, {
            ...(name ? { displayName: name } : {}),
            ...(isActive !== undefined ? { disabled: !isActive } : {}),
          });
        } catch (fbErr) {
          console.warn('Firebase user sync warning:', fbErr.message);
        }
      }

      res.json(serializeUser(updated));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   DELETE /api/users/:id
// @desc    Delete user permanently (Admin only)
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: userRow } = await supabase
      .from('users')
      .select('id, firebase_uid')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!userRow) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { error } = await supabase.from('users').delete().eq('id', req.params.id);
    if (error) {
      console.error('Delete user error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    if (userRow.firebase_uid && isFirebaseAdminConfigured()) {
      try {
        await getFirebaseAuth().deleteUser(userRow.firebase_uid);
      } catch (fbErr) {
        console.warn('Firebase delete user warning:', fbErr.message);
      }
    }

    res.json({ message: 'User deleted permanently' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
