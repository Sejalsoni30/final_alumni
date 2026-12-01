import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import {
  Settings,
  Bell,
  Lock,
  Eye,
  EyeOff,
  Save,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import toast from 'react-hot-toast';

const PREFS_STORAGE_KEY = 'spu_notification_prefs';

const DEFAULT_PREFS = {
  email: true,
  jobs: true,
  events: true,
  messages: true,
};

const SettingsPage = () => {
  const { user, logout, api } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const togglePref = (key, label) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      toast.success(`${label} ${next[key] ? 'enabled' : 'disabled'}`);
      return next;
    });
  };

  const handlePasswordChange = useCallback(
    async (e) => {
      e.preventDefault();

      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        toast.error('New passwords do not match');
        return;
      }
      if (passwordForm.newPassword.length < 6) {
        toast.error('New password must be at least 6 characters');
        return;
      }

      setLoading(true);
      try {
        await api.put('/users/password', passwordForm);
        toast.success('Password updated successfully');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to change password');
      } finally {
        setLoading(false);
      }
    },
    [api, passwordForm]
  );

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'General Settings', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-description">Manage your account settings, appearance, and security</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="card p-3">
            <nav className="space-y-1" aria-label="Settings sections">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2.5 text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'general' && (
            <>
              <div className="card">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Account Information
                </h2>
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  <div className="flex justify-between items-center py-3.5">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Name</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{user.name}</p>
                    </div>
                    <Link to="/profile" className="btn btn-secondary btn-sm">
                      Edit in Profile
                    </Link>
                  </div>
                  <div className="flex justify-between items-center py-3.5">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Email</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                    <span className="badge badge-secondary">Verified</span>
                  </div>
                  <div className="flex justify-between items-center py-3.5">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Role</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{user.role}</p>
                    </div>
                    <span className="badge badge-primary capitalize">{user.role}</span>
                  </div>
                  <div className="flex justify-between items-center py-3.5">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Account Status</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Active portal member</p>
                    </div>
                    <span className="badge badge-success">Active</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Appearance</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Switch between Light and Dark theme across the portal
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="btn btn-secondary inline-flex items-center gap-2"
                  >
                    {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
                    <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'notifications' && (
            <div className="card">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Notification Preferences
              </h2>
              <div className="space-y-4">
                {[
                  {
                    key: 'email',
                    title: 'Email Notifications',
                    desc: 'Receive email updates about your account',
                  },
                  {
                    key: 'jobs',
                    title: 'Job Notifications',
                    desc: 'Get notified about new job opportunities',
                  },
                  {
                    key: 'events',
                    title: 'Event Notifications',
                    desc: 'Receive updates about upcoming campus & alumni events',
                  },
                  {
                    key: 'messages',
                    title: 'Direct Messages',
                    desc: 'Show alerts for incoming mentorship & network messages',
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-700/70"
                  >
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{item.title}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={Boolean(prefs[item.key])}
                        onChange={() => togglePref(item.key, item.title)}
                      />
                      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <>
              <div className="card">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Change Password
                </h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="form-label">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        className="input pr-10"
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                        }
                        placeholder="Enter current password"
                        required
                      />
                      <button
                        type="button"
                        aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="form-label">New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        className="input pr-10"
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                        }
                        placeholder="Enter new password"
                        minLength="6"
                        required
                      />
                      <button
                        type="button"
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="input pr-10"
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                        }
                        placeholder="Confirm new password"
                        minLength="6"
                        required
                      />
                      <button
                        type="button"
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button type="submit" disabled={loading} className="btn btn-primary inline-flex items-center">
                      {loading ? (
                        <>
                          <LoadingSpinner size="small" className="mr-2" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Update Password
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              <div className="card border-red-200 dark:border-red-900/60">
                <h2 className="text-lg font-bold text-red-700 dark:text-red-400 mb-3">Session</h2>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Logout</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Sign out of your account on this device
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="btn btn-error inline-flex items-center shrink-0"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
