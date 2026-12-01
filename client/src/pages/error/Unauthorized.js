import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button, Card } from '../../components/ui';

const Unauthorized = () => (
  <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-4">
    <Card className="w-full max-w-md text-center p-8">
      <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300">
        <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">403 Forbidden</p>
      <h1 className="mt-2 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
        Access Restricted
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Your account role does not have permission to view this page.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/dashboard">
          <Button variant="primary" leftIcon={ArrowLeft}>
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </Card>
  </div>
);

export default Unauthorized;
