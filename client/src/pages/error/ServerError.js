import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import AuthShell from '../../components/AuthShell';

const ServerError = () => {
  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <AuthShell backTo={null} maxWidthClass="max-w-md">
      <div className="rounded-[28px] border border-white/75 bg-white/95 p-8 text-center text-slate-900 shadow-2xl backdrop-blur-2xl">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-red-600 ring-1 ring-red-200">
          <AlertTriangle className="h-10 w-10" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-red-600">
          Error 500
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Server Error
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Something went wrong on our end. Please try again in a moment.
        </p>

        <div className="mt-7 space-y-3">
          <button
            type="button"
            onClick={handleRefresh}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition hover:-translate-y-0.5"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Page
          </button>
          <Link
            to="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Home className="h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    </AuthShell>
  );
};

export default ServerError;
