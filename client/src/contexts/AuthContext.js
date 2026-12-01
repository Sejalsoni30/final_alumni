import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile as updateFirebaseProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword as updateFirebasePassword,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';

// Normalize API base URL so both https://host and https://host/api work cleanly
const resolveApiBaseUrl = () => {
  const configured = (process.env.REACT_APP_API_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    return configured.endsWith('/api') ? configured : `${configured}/api`;
  }
  return process.env.NODE_ENV === 'development' ? 'http://localhost:5000/api' : '/api';
};

// Create axios instance
const api = axios.create({
  baseURL: resolveApiBaseUrl(),
});

/** Resolve relative backend asset paths (e.g. /api/uploads/...) against the configured API origin. */
export const resolveAssetUrl = (assetPath) => {
  if (!assetPath) return null;
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith('blob:')) {
    return assetPath;
  }
  const baseUrl = api.defaults.baseURL || '';
  if (/^https?:\/\//i.test(baseUrl)) {
    const apiOrigin = baseUrl.replace(/\/api\/?$/, '');
    return `${apiOrigin}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
  }
  return assetPath;
};

// Attach fresh Firebase ID token to every API request
api.interceptors.request.use(
  async (config) => {
    let token = localStorage.getItem('token');
    if (auth?.currentUser) {
      try {
        token = await auth.currentUser.getIdToken();
        localStorage.setItem('token', token);
      } catch {
        // Fall back to stored token if refresh fails
      }
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const AuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isLoading: true,
  isAuthenticated: false,
};

const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  LOAD_USER_SUCCESS: 'LOAD_USER_SUCCESS',
  LOAD_USER_FAILURE: 'LOAD_USER_FAILURE',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
};

const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return { ...state, isLoading: true };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.LOGOUT:
    case AUTH_ACTIONS.LOAD_USER_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };
    case AUTH_ACTIONS.LOAD_USER_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    case AUTH_ACTIONS.UPDATE_PROFILE:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    default:
      return state;
  }
};

const formatFirebaseError = (error) => {
  const code = error?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please try again later.';
  }
  return error?.response?.data?.message || error?.message || 'Authentication failed';
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const authFlowBusyRef = useRef(false);

  // Sync Firebase Auth session with Supabase user profile on mount
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE });
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (authFlowBusyRef.current) return;

      if (!fbUser) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE });
        return;
      }

      try {
        const idToken = await fbUser.getIdToken();
        localStorage.setItem('token', idToken);
        const response = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!response.data?.role) {
          throw new Error('Invalid user payload from /api/auth/me');
        }
        localStorage.setItem('user', JSON.stringify(response.data));
        dispatch({
          type: AUTH_ACTIONS.LOAD_USER_SUCCESS,
          payload: response.data,
        });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE });
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password, role = null) => {
    if (!isFirebaseConfigured || !auth) {
      toast.error('Firebase is not configured. Add REACT_APP_FIREBASE_* environment variables.');
      return false;
    }

    authFlowBusyRef.current = true;
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });

      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await credential.user.getIdToken();

      const endpoint = role === 'admin' ? '/auth/admin-login' : '/auth/login';
      const response = await api.post(
        endpoint,
        { idToken },
        { headers: { Authorization: `Bearer ${idToken}` } }
      );

      const { user } = response.data || {};
      if (!user || !user.role) {
        throw new Error(
          'Backend API returned an invalid response. Check that REACT_APP_API_URL points to your running Express server.'
        );
      }

      if (role && user.role !== role) {
        await signOut(auth);
        toast.error(`This account is not registered as a ${role}`);
        dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE });
        return false;
      }

      localStorage.setItem('token', idToken);
      localStorage.setItem('user', JSON.stringify(user));

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { token: idToken, user },
      });

      toast.success(`Welcome back, ${user.name}!`);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      if (auth.currentUser) {
        await signOut(auth).catch(() => {});
      }
      toast.error(formatFirebaseError(error));
      dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE });
      return false;
    } finally {
      authFlowBusyRef.current = false;
    }
  };

  const register = async (userData) => {
    if (!isFirebaseConfigured || !auth) {
      toast.error('Firebase is not configured. Add REACT_APP_FIREBASE_* environment variables.');
      return false;
    }

    authFlowBusyRef.current = true;
    let createdFirebaseUser = null;
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });

      const credential = await createUserWithEmailAndPassword(
        auth,
        userData.email.trim(),
        userData.password
      );
      createdFirebaseUser = credential.user;

      if (userData.name) {
        await updateFirebaseProfile(credential.user, { displayName: userData.name.trim() });
      }

      const idToken = await credential.user.getIdToken(true);
      const response = await api.post(
        '/auth/register',
        {
          name: userData.name,
          email: userData.email,
          role: userData.role,
          idToken,
        },
        { headers: { Authorization: `Bearer ${idToken}` } }
      );

      const { user } = response.data || {};
      if (!user || !user.role) {
        throw new Error(
          'Backend API returned an invalid response. Check that REACT_APP_API_URL points to your running Express server.'
        );
      }

      localStorage.setItem('token', idToken);
      localStorage.setItem('user', JSON.stringify(user));

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { token: idToken, user },
      });

      toast.success(`Welcome to Alumni Connect, ${user.name}!`);
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      // Roll back Firebase Auth account if Supabase profile creation failed
      if (createdFirebaseUser) {
        await createdFirebaseUser.delete().catch(() => {});
      }
      toast.error(formatFirebaseError(error));
      dispatch({ type: AUTH_ACTIONS.LOGIN_FAILURE });
      return false;
    } finally {
      authFlowBusyRef.current = false;
    }
  };

  const resetPassword = async (email) => {
    if (!isFirebaseConfigured || !auth) {
      toast.error('Firebase is not configured.');
      return false;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      toast.success('Password reset email sent! Check your inbox.');
      return true;
    } catch (error) {
      toast.error(formatFirebaseError(error));
      return false;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!isFirebaseConfigured || !auth?.currentUser?.email) {
      toast.error('No active Firebase session found');
      return false;
    }
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updateFirebasePassword(auth.currentUser, newPassword);
      toast.success('Password updated successfully');
      return true;
    } catch (error) {
      toast.error(formatFirebaseError(error));
      return false;
    }
  };

  const logout = async () => {
    if (auth) {
      await signOut(auth).catch(() => {});
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      dispatch({
        type: AUTH_ACTIONS.UPDATE_PROFILE,
        payload: response.data,
      });
      localStorage.setItem('user', JSON.stringify(response.data));
      toast.success('Profile updated successfully');
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return false;
    }
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    resetPassword,
    changePassword,
    api,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
