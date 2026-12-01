import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import AuthShell from '../../components/AuthShell';
import { Button, Card } from '../../components/ui';

const ServerError = () => {
  return (
    <AuthShell backTo={null} maxWidthClass="max-w-md">
      <Card padding="p-8" className="text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400">
          <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
          500
        </p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          We hit an unexpected server error. Try refreshing the page or return to your workspace.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <Button
            variant="primary"
            fullWidth
            leftIcon={<RefreshCw className="h-4 w-4" strokeWidth={1.75} />}
            onClick={() => window.location.reload()}
          >
            Refresh page
          </Button>
          <Link to="/dashboard">
            <Button variant="secondary" fullWidth>
              Go to Workspace
            </Button>
          </Link>
        </div>
      </Card>
    </AuthShell>
  );
};

export default ServerError;
