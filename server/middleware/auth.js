const { verifyFirebaseToken } = require('../config/firebaseAdmin');
const { getSupabase } = require('../config/supabase');
const { serializeUser } = require('../utils/serializers');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = await verifyFirebaseToken(token);
    const supabase = getSupabase();

    let { data: userRow, error } = await supabase
      .from('users')
      .select('*')
      .eq('firebase_uid', decoded.uid)
      .maybeSingle();

    if (error) {
      console.error('Auth lookup error:', error);
      return res.status(500).json({ message: 'Database error during authentication' });
    }

    // Link pre-provisioned user by email if firebase_uid was not set yet
    if (!userRow && decoded.email) {
      const { data: emailUser, error: emailError } = await supabase
        .from('users')
        .select('*')
        .eq('email', decoded.email.toLowerCase())
        .maybeSingle();

      if (!emailError && emailUser) {
        const { data: linked } = await supabase
          .from('users')
          .update({ firebase_uid: decoded.uid })
          .eq('id', emailUser.id)
          .select('*')
          .single();
        userRow = linked || emailUser;
      }
    }

    if (!userRow) {
      return res.status(401).json({ message: 'User profile not found in database' });
    }

    if (!userRow.is_active) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    req.user = serializeUser(userRow);
    req.firebaseUser = decoded;
    next();
  } catch (error) {
    console.error('Firebase token verification failed:', error.message);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied. Insufficient permissions.',
      });
    }
    next();
  };
};

module.exports = { auth, authorize };
