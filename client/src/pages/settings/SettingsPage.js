import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Bell, Eye, EyeOff, Lock, LogOut, Moon, Save, Settings, Sun } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Badge, Button, Card, Tabs } from '../../components/ui';

const PREFS_STORAGE_KEY = 'spu_notification_prefs';
const DEFAULT_PREFS = { email: true, jobs: true, events: true, messages: true };

const SettingsPage = () => {
  const { user, logout, changePassword } = useAuth();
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
      // Ignore quota errors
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
        const ok = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
        if (ok) {
          setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        }
      } finally {
        setLoading(false);
      }
    },
    [changePassword, passwordForm]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Preferences
          </p>
          <h1 className="mt-1 page-title">Settings</h1>
          <p className="page-description">
            Manage appearance, alert preferences, and account security.
          </p>
        </div>

        <Tabs
          items={[
            { value: 'general', label: 'General', icon: Settings },
            { value: 'notifications', label: 'Notifications', icon: Bell },
            { value: 'security', label: 'Security', icon: Lock },
          ]}
          value={activeTab}
          onChange={setActiveTab}
          variant="segmented"
        />
      </div>

      {activeTab === 'general' && (
        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Workspace Preferences
          </h2>
          <div className="mt-5 divide-y divide-zinc-200 dark:divide-zinc-800">
            <div className="flex items-center justify-between gap-4 py-4 first:pt-0">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Theme</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Switch between light and dark appearance. Currently {isDark ? 'Dark' : 'Light'}.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                onClick={toggleTheme}
              >
                {isDark ? 'Switch to Light' : 'Switch to Dark'}
              </Button>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Signed-in Account
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Signed in as {user?.name} · Role:{' '}
                  <span className="capitalize">{user?.role}</span>
                </p>
              </div>
              <Badge variant="neutral" className="capitalize">
                {user?.role}
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Session</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Sign out of your account on this browser.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<LogOut className="h-3.5 w-3.5" />}
                onClick={logout}
              >
                Sign out
              </Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && (
        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Alert Preferences
          </h2>
          <div className="mt-5 divide-y divide-zinc-200 dark:divide-zinc-800">
            {[
              { key: 'email', label: 'Email Digests', desc: 'Portal activity summaries and digests' },
              { key: 'jobs', label: 'Job Alerts', desc: 'New opportunities matching your profile' },
              { key: 'events', label: 'Event Updates', desc: 'Upcoming seminars, reunions, and RSVP reminders' },
              { key: 'messages', label: 'Direct Messages', desc: 'Mentorship replies and 1-on-1 messages' },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {item.label}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.desc}</p>
                </div>
                <Button
                  variant={prefs[item.key] ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => togglePref(item.key, item.label)}
                >
                  {prefs[item.key] ? 'Enabled' : 'Paused'}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card padding="p-6">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Change Password
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Update the password associated with your Firebase portal account.
          </p>

          <form onSubmit={handlePasswordChange} className="mt-5 max-w-md space-y-4">
            {[
              {
                id: 'cur-pw',
                label: 'Current password',
                key: 'currentPassword',
                show: showCurrentPassword,
                setShow: setShowCurrentPassword,
              },
              {
                id: 'new-pw',
                label: 'New password',
                key: 'newPassword',
                show: showNewPassword,
                setShow: setShowNewPassword,
              },
              {
                id: 'confirm-pw',
                label: 'Confirm new password',
                key: 'confirmPassword',
                show: showConfirmPassword,
                setShow: setShowConfirmPassword,
              },
            ].map((field) => (
              <div key={field.id}>
                <label
                  htmlFor={field.id}
                  className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {field.label}
                </label>
                <div className="relative">
                  <input
                    id={field.id}
                    type={field.show ? 'text' : 'password'}
                    required
                    value={passwordForm[field.key]}
                    onChange={(e) =>
                      setPasswordForm((p) => ({ ...p, [field.key]: e.target.value }))
                    }
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => field.setShow((v) => !v)}
                    aria-label={field.show ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    {field.show ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            ))}

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              leftIcon={<Save className="h-3.5 w-3.5" />}
            >
              Update password
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};

export default SettingsPage;
