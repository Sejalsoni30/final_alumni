import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

/**
 * Computes profile completion percentage from the user's profile fields and encourages completion.
 */
const ProfileCompletenessCard = ({ user }) => {
  if (!user) return null;

  const profile = user.profile || {};
  const checks = [
    { key: 'bio', label: 'Bio', filled: Boolean(profile.bio?.trim()) },
    { key: 'phone', label: 'Phone', filled: Boolean(profile.phone?.trim()) },
    { key: 'location', label: 'Location', filled: Boolean(profile.location?.trim()) },
    { key: 'graduationYear', label: 'Batch Year', filled: Boolean(profile.graduationYear) },
    { key: 'branch', label: 'Branch', filled: Boolean(profile.branch?.trim()) },
    { key: 'school', label: 'School / Dept', filled: Boolean(profile.school?.trim()) },
    { key: 'skills', label: 'Skills', filled: Array.isArray(profile.skills) && profile.skills.length > 0 },
    { key: 'linkedin', label: 'LinkedIn', filled: Boolean(profile.linkedin?.trim()) },
    { key: 'avatar', label: 'Photo', filled: Boolean(profile.avatar) },
  ];

  if (user.role === 'alumni') {
    checks.push({
      key: 'currentCompany',
      label: 'Company',
      filled: Boolean(profile.currentCompany?.trim()),
    });
  }

  const completedCount = checks.filter((c) => c.filled).length;
  const percent = Math.round((completedCount / checks.length) * 100);
  const missing = checks.filter((c) => !c.filled).slice(0, 4);

  if (percent === 100) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/80 px-5 py-3.5 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <span>Your profile is 100% complete — you stand out in the SPU directory.</span>
        </div>
        <Link
          to="/profile"
          className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
        >
          Review profile →
        </Link>
      </div>
    );
  }

  return (
    <div className="card border-primary-100 dark:border-slate-700">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Profile Completeness — {percent}%
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Complete your academic & career details so peers and recruiters can discover you faster.
          </p>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-600 to-indigo-500 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>

          {missing.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Missing:
              </span>
              {missing.map((item) => (
                <span
                  key={item.key}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-700/70 dark:text-slate-300"
                >
                  {item.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <Link
          to="/profile"
          className="btn btn-primary inline-flex items-center justify-center gap-2 shrink-0 text-sm"
        >
          <span>Complete Profile</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default ProfileCompletenessCard;
