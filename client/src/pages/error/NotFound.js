import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import AuthShell from '../../components/AuthShell';
import { Button, Card } from '../../components/ui';

const NotFound = () => {
  return (
    <AuthShell backTo={null} maxWidthClass="max-w-md">
      <Card padding="p-8" className="text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400">
          <SearchX className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-zinc-400">
          404
        </p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          The page you are looking for does not exist or has been moved.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link to="/dashboard">
            <Button variant="primary" fullWidth>
              Go to Workspace
            </Button>
          </Link>
          <Link to="/login">
            <Button
              variant="secondary"
              fullWidth
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
            >
              Back to Portal Home
            </Button>
          </Link>
        </div>
      </Card>
    </AuthShell>
  );
};

export default NotFound;
