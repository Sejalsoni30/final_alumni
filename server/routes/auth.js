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

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const splitNameParts = (fullName, firstName, lastName) => {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  return {
    firstName: (firstName || parts[0] || '').trim(),
    lastName: (lastName || parts.slice(1).join(' ') || '').trim(),
  };
};

const isMissingColumnError = (err) =>
  err &&
  (err.code === '42703' ||
    err.code === 'PGRST204' ||
    /column .* does not exist/i.test(err.message || '') ||
    /could not find the '.*' column/i.test(err.message || ''));

const buildExtendedUserColumns = (profile, fullName) => {
  const { firstName, lastName } = splitNameParts(fullName, profile.firstName, profile.lastName);
  return {
    first_name: firstName || null,
    last_name: lastName || null,
    phone: profile.phone || null,
    graduation_year: profile.graduationYear ? Number(profile.graduationYear) : null,
    department: profile.department || profile.school || null,
    branch: profile.branch || profile.degree || null,
    student_id: profile.studentId || null,
    current_company: profile.currentCompany || null,
    current_position: profile.currentPosition || profile.jobTitle || null,
    location: profile.location || null,
    skills: Array.isArray(profile.skills) ? profile.skills : [],
    linkedin_url: profile.linkedin || null,
    portfolio_url: profile.portfolio || profile.github || null,
    bio: profile.bio || null,
  };
};

// @route   POST /api/auth/register
// @desc    Create Supabase user profile after Firebase Auth registration
// @access  Private (requires valid Firebase ID token)
router.post(
  '/register',
  [
    body('role').isIn(['student', 'alumni']).withMessage('Role must be student or alumni'),
    body().custom((_, { req }) => {
      const combined = (
        req.body.name ||
        [req.body.firstName, req.body.lastName].filter(Boolean).join(' ')
      ).trim();
      if (!combined) {
        throw new Error('Name is required');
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

      const idToken = extractBearerToken(req);
      if (!idToken) {
        return res.status(401).json({ message: 'Firebase ID token is required' });
      }

      const decoded = await verifyFirebaseToken(idToken);
      const email = (decoded.email || req.body.email || '').toLowerCase().trim();
      if (!email) {
        return res.status(400).json({ message: 'Verified email is required' });
      }

      const {
        name,
        firstName,
        lastName,
        role,
        phone,
        graduationYear,
        department,
        school,
        degree,
        branch,
        studentId,
        currentCompany,
        currentPosition,
        jobTitle,
        location,
        skills,
        linkedin,
        portfolio,
        github,
        bio,
      } = req.body;

      const resolvedName = (
        name ||
        [firstName, lastName].filter(Boolean).join(' ')
      ).trim();
      const nameParts = splitNameParts(resolvedName, firstName, lastName);

      const supabase = getSupabase();

      const { data: existing } = await supabase
        .from('users')
        .select('*')
        .or(`firebase_uid.eq.${decoded.uid},email.eq.${email}`)
        .maybeSingle();

      if (existing) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const normalizedSkills = normalizeSkills(skills);
      const resolvedSchool = (school || department || '').trim();
      const resolvedBranch = (branch || degree || '').trim();
      const resolvedTitle = (jobTitle || currentPosition || '').trim();
      const resolvedPortfolio = (portfolio || github || '').trim();

      const profilePayload = {
        avatar: '',
        skills: normalizedSkills,
        ...(nameParts.firstName ? { firstName: nameParts.firstName } : {}),
        ...(nameParts.lastName ? { lastName: nameParts.lastName } : {}),
        ...(phone ? { phone: String(phone).trim() } : {}),
        ...(graduationYear ? { graduationYear: Number(graduationYear) } : {}),
        ...(resolvedSchool ? { school: resolvedSchool, department: resolvedSchool } : {}),
        ...(resolvedBranch ? { branch: resolvedBranch, degree: resolvedBranch } : {}),
        ...(studentId ? { studentId: String(studentId).trim() } : {}),
        ...(currentCompany ? { currentCompany: String(currentCompany).trim() } : {}),
        ...(resolvedTitle ? { jobTitle: resolvedTitle, currentPosition: resolvedTitle } : {}),
        ...(location ? { location: String(location).trim() } : {}),
        ...(linkedin ? { linkedin: String(linkedin).trim() } : {}),
        ...(resolvedPortfolio ? { github: resolvedPortfolio, portfolio: resolvedPortfolio } : {}),
        ...(bio ? { bio: String(bio).trim() } : {}),
      };

      const baseInsert = {
        firebase_uid: decoded.uid,
        name: resolvedName,
        email,
        role,
        profile: profilePayload,
        is_verified: Boolean(decoded.email_verified),
        is_active: true,
        last_login: new Date().toISOString(),
      };

      let { data: created, error } = await supabase
        .from('users')
        .insert({
          ...baseInsert,
          ...buildExtendedUserColumns(profilePayload, resolvedName),
        })
        .select('*')
        .single();

      // Fall back gracefully if the Supabase SQL table has not added extended columns yet
      if (isMissingColumnError(error)) {
        ({ data: created, error } = await supabase
          .from('users')
          .insert(baseInsert)
          .select('*')
          .single());
      }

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
        firstName,
        lastName,
        phone,
        bio,
        location,
        linkedin,
        github,
        portfolio,
        graduationYear,
        branch,
        degree,
        school,
        department,
        studentId,
        currentCompany,
        jobTitle,
        currentPosition,
        skills,
      } = req.body;

      if (firstName !== undefined) nextProfile.firstName = firstName;
      if (lastName !== undefined) nextProfile.lastName = lastName;
      if (phone !== undefined) nextProfile.phone = phone;
      if (bio !== undefined) nextProfile.bio = bio;
      if (location !== undefined) nextProfile.location = location;
      if (linkedin !== undefined) nextProfile.linkedin = linkedin;
      if (github !== undefined || portfolio !== undefined) {
        const link = portfolio ?? github;
        nextProfile.github = link;
        nextProfile.portfolio = link;
      }
      if (graduationYear !== undefined) {
        nextProfile.graduationYear = graduationYear ? Number(graduationYear) : undefined;
      }
      if (branch !== undefined || degree !== undefined) {
        const resolvedBranch = branch ?? degree;
        nextProfile.branch = resolvedBranch;
        nextProfile.degree = resolvedBranch;
      }
      if (school !== undefined || department !== undefined) {
        const resolvedSchool = school ?? department;
        nextProfile.school = resolvedSchool;
        nextProfile.department = resolvedSchool;
      }
      if (studentId !== undefined) nextProfile.studentId = studentId;
      if (currentCompany !== undefined) nextProfile.currentCompany = currentCompany;
      if (jobTitle !== undefined || currentPosition !== undefined) {
        const resolvedTitle = jobTitle ?? currentPosition;
        nextProfile.jobTitle = resolvedTitle;
        nextProfile.currentPosition = resolvedTitle;
      }
      if (skills !== undefined) {
        nextProfile.skills = normalizeSkills(skills);
      }

      const resolvedName = name ? name.trim() : currentRow.name;
      const baseUpdate = {
        ...(name ? { name: resolvedName } : {}),
        profile: nextProfile,
      };

      let { data: updated, error: updateError } = await supabase
        .from('users')
        .update({
          ...baseUpdate,
          ...buildExtendedUserColumns(nextProfile, resolvedName),
        })
        .eq('id', req.user._id)
        .select('*')
        .single();

      if (isMissingColumnError(updateError)) {
        ({ data: updated, error: updateError } = await supabase
          .from('users')
          .update(baseUpdate)
          .eq('id', req.user._id)
          .select('*')
          .single());
      }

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
