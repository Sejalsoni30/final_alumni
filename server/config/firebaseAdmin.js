const axios = require('axios');
const jwt = require('jsonwebtoken');
const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = null;
let certsExpiresAt = 0;

/** Initialize Firebase Admin SDK when full service account credentials are provided. */
const initFirebaseAdmin = () => {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  if (serviceAccountJson) {
    const parsed = JSON.parse(serviceAccountJson);
    return initializeApp({
      credential: cert(parsed),
    });
  }

  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  if (!projectId) {
    console.warn(
      'Firebase credentials missing: set FIREBASE_PROJECT_ID (plus optional service account keys) in server/.env'
    );
  }
  return null;
};

initFirebaseAdmin();

const isFirebaseAdminConfigured = () => getApps().length > 0;

const getFirebaseAuth = () => {
  if (!isFirebaseAdminConfigured()) {
    throw new Error(
      'Firebase Admin service account is not configured. Set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.'
    );
  }
  return getAuth();
};

const fetchGooglePublicCerts = async () => {
  if (cachedCerts && Date.now() < certsExpiresAt) {
    return cachedCerts;
  }
  const response = await axios.get(GOOGLE_CERTS_URL, { timeout: 10000 });
  const cacheControl = response.headers['cache-control'] || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSeconds = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 3600;
  cachedCerts = response.data;
  certsExpiresAt = Date.now() + maxAgeSeconds * 1000;
  return cachedCerts;
};

/**
 * Verify a Firebase ID token. Uses Firebase Admin SDK when configured,
 * or verifies RS256 signature against Google's public securetoken certs using FIREBASE_PROJECT_ID.
 */
const verifyFirebaseToken = async (idToken) => {
  if (isFirebaseAdminConfigured()) {
    return getAuth().verifyIdToken(idToken);
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error('Firebase is not configured. Set FIREBASE_PROJECT_ID in server/.env.');
  }

  const decodedComplete = jwt.decode(idToken, { complete: true });
  if (!decodedComplete || !decodedComplete.header?.kid || decodedComplete.header?.alg !== 'RS256') {
    throw new Error('Invalid Firebase ID token header');
  }

  const certs = await fetchGooglePublicCerts();
  const publicKey = certs[decodedComplete.header.kid];
  if (!publicKey) {
    throw new Error('Unable to find matching Google public key for Firebase token');
  }

  const verified = jwt.verify(idToken, publicKey, {
    algorithms: ['RS256'],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });

  if (!verified.sub || typeof verified.sub !== 'string') {
    throw new Error('Invalid Firebase token subject');
  }

  return {
    ...verified,
    uid: verified.user_id || verified.sub,
  };
};

module.exports = {
  isFirebaseAdminConfigured,
  getFirebaseAuth,
  verifyFirebaseToken,
};
