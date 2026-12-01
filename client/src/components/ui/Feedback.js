import React from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';
import Button from './Button';

export const Skeleton = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-md bg-zinc-200/80 dark:bg-zinc-800 ${className}`}
  />
);

export const SkeletonCard = () => (
  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
    <div className="flex items-center gap-3">
      <Skeleton className="h-10 w-10 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-5/6" />
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
    <Skeleton className="h-8 w-full" />
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} className="h-11 w-full" />
    ))}
  </div>
);

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description,
  action,
  className = '',
}) => (
  <div
    className={`rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 px-6 py-12 text-center ${className}`}
  >
    <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </div>
    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
    {description && (
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        {description}
      </p>
    )}
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

export const ErrorState = ({
  title = 'Something went wrong',
  message,
  description = 'Unable to load this view. Please try again.',
  onRetry,
  className = '',
}) => (
  <div
    role="alert"
    className={`rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 px-6 py-10 text-center ${className}`}
  >
    <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-red-600 dark:text-red-400" strokeWidth={1.75} />
    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
      {message || description}
    </p>
    {onRetry && (
      <div className="mt-5">
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </div>
    )}
  </div>
);

export const Tooltip = ({ label, children, className = '' }) => (
  <span className={`group relative inline-flex ${className}`}>
    {children}
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-subtle transition-opacity duration-150 group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-800"
    >
      {label}
    </span>
  </span>
);
