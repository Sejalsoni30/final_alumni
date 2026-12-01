const express = require('express');
const path = require('path');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const { verifyFirebaseToken } = require('../config/firebaseAdmin');
const { getSupabase } = require('../config/supabase');
const { serializeUser } = require('../utils/serializers');
const { auth } = require('../middleware/auth');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WEBP images are allowed'), false);
    }
  },
});

const router = express.Router();

const extractBearerToken = (req) =>
  req.header('Authorization')?.replace('Bearer ', '') || req.body?.idToken;

// @route   POST /api/auth/register
// @desc    Create Supabase user profile after Firebase Auth registration
// @access  Private (requires valid Firebase ID token)
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('role').isIn(['student', 'alumni']).withMessage('Role must be student or alumni'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const idToken = extractBearerToken(req);
      if (!idToken) {
        return res.status(401).json({ message: 'Firebase ID token is required' });
      }

      const decoded = await verifyFirebaseToken(idToken);
      const email = (decoded.email || req.body.email || '').toLowerCase().trim();
      if (!email) {
        return res.status(400).json({ message: 'Verified email is required' });
      }

      const { name, role } = req.body;
      const supabase = getSupabase();

      const { data: existing } = await supabase
        .from('users')
        .select('*')
        .or(`firebase_uid.eq.${decoded.uid},email.eq.${email}`)
        .maybeSingle();

      if (existing) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const { data: created, error } = await supabase
        .from('users')
        .insert({
          firebase_uid: decoded.uid,
          name: name.trim(),
          email,
          role,
          profile: { avatar: '', skills: [] },
          is_verified: Boolean(decoded.email_verified),
          is_active: true,
          last_login: new Date().toISOString(),
        })
        .select('*')
        .single();

      if (error) {
        console.error('Supabase user insert error:', error);
        return res.status(500).json({ message: 'Failed to create user profile' });
      }

      res.status(201).json({
        user: serializeUser(created),
      });
    } catch (error) {
      console.error('Register error:', error);
      const isConfigError = error.message?.includes('is not configured');
      res.status(isConfigError ? 503 : 500).json({
        message: isConfigError ? error.message : 'Server error',
      });
    }
  }
);

const handleFirebaseLogin = async (req, res, requiredRole = null) => {
  try {
    const idToken = extractBearerToken(req);
    if (!idToken) {
      return res.status(401).json({ message: 'Firebase ID token is required' });
    }

    const decoded = await verifyFirebaseToken(idToken);
    const supabase = getSupabase();

    let { data: userRow, error } = await supabase
      .from('users')
      .select('*')
      .eq('firebase_uid', decoded.uid)
      .maybeSingle();

    if (!userRow && decoded.email) {
      const { data: byEmail } = await supabase
        .from('users')
        .select('*')
        .eq('email', decoded.email.toLowerCase())
        .maybeSingle();
      userRow = byEmail;
    }

    if (error) {
      console.error('Login query error:', error);
      return res.status(500).json({ message: 'Server error' });
    }

    if (!userRow) {
      return res.status(404).json({
        message: 'Account profile not found. Please complete registration first.',
      });
    }

    if (requiredRole && userRow.role !== requiredRole) {
      return res.status(403).json({ message: `Invalid ${requiredRole} credentials` });
    }

    if (!userRow.is_active) {
      return res.status(400).json({ message: 'Account is deactivated' });
    }

    const { data: updated } = await supabase
      .from('users')
      .update({
        firebase_uid: decoded.uid,
        last_login: new Date().toISOString(),
        is_verified: userRow.is_verified || Boolean(decoded.email_verified),
      })
      .eq('id', userRow.id)
      .select('*')
      .single();

    res.json({
      user: serializeUser(updated || userRow),
    });
  } catch (error) {
    console.error('Firebase login error:', error);
    const isConfigError = error.message?.includes('is not configured');
    res.status(isConfigError ? 503 : 401).json({
      message: isConfigError ? error.message : 'Invalid Firebase credentials',
    });
  }
};

// @route   POST /api/auth/login
// @desc    Verify Firebase token, update lastLogin, and return Supabase user profile
// @access  Public (with Firebase ID token)
router.post('/login', (req, res) => handleFirebaseLogin(req, res, null));

// @route   POST /api/auth/admin-login
// @desc    Verify Firebase token and enforce admin role
// @access  Public (with Firebase ID token)
router.post('/admin-login', (req, res) => handleFirebaseLogin(req, res, 'admin'));

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile (with Supabase Storage avatar upload)
// @access  Private
router.put(
  '/profile',
  auth,
  upload.single('avatar'),
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('phone')
      .optional({ checkFalsy: true })
      .matches(/^[+]?[\d\s-()]+$/)
      .withMessage('Please enter a valid phone number'),
    body('bio')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Bio cannot exceed 500 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const supabase = getSupabase();
      const { data: currentRow, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', req.user._id)
        .single();

      if (fetchError || !currentRow) {
        return res.status(404).json({ message: 'User not found' });
      }

      const nextProfile = { ...(currentRow.profile || {}) };

      if (req.file) {
        const ext = path.extname(req.file.originalname).toLowerCase() || '.png';
        const filePath = `${req.user._id}/${Date.now()}${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, req.file.buffer, {
            contentType: req.file.mimetype,
            upsert: true,
          });

        if (uploadError) {
          console.error('Supabase Storage avatar upload error:', uploadError);
          return res.status(500).json({
            message: 'Avatar upload failed. Ensure the "avatars" bucket exists in Supabase Storage.',
          });
        }

        const { data: publicUrlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);
        nextProfile.avatar = publicUrlData.publicUrl;
      }

      const {
        name,
        phone,
        bio,
        location,
        linkedin,
        graduationYear,
        branch,
        school,
        currentCompany,
        jobTitle,
        skills,
      } = req.body;

      if (phone !== undefined) nextProfile.phone = phone;
      if (bio !== undefined) nextProfile.bio = bio;
      if (location !== undefined) nextProfile.location = location;
      if (linkedin !== undefined) nextProfile.linkedin = linkedin;
      if (graduationYear !== undefined) {
        nextProfile.graduationYear = graduationYear ? Number(graduationYear) : undefined;
      }
      if (branch !== undefined) nextProfile.branch = branch;
      if (school !== undefined) nextProfile.school = school;
      if (currentCompany !== undefined) nextProfile.currentCompany = currentCompany;
      if (jobTitle !== undefined) nextProfile.jobTitle = jobTitle;
      if (skills !== undefined) {
        nextProfile.skills =
          typeof skills === 'string'
            ? skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : skills;
      }

      const { data: updated, error: updateError } = await supabase
        .from('users')
        .update({
          ...(name ? { name: name.trim() } : {}),
          profile: nextProfile,
        })
        .eq('id', req.user._id)
        .select('*')
        .single();

      if (updateError) {
        console.error('Profile update error:', updateError);
        return res.status(500).json({ message: 'Failed to update profile' });
      }

      res.json(serializeUser(updated));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
