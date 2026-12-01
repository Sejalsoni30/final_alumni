import React from 'react';

export const Card = ({
  children,
  interactive = false,
  padding = 'p-6',
  className = '',
  ...props
}) => (
  <div
    className={`rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-subtle transition-all duration-200 ease-out ${
      interactive
        ? 'hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-elevated'
        : ''
    } ${padding} ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ children, className = '' }) => (
  <div className={`border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-4 ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 ${className}`}>
    {children}
  </h3>
);

export const CardDescription = ({ children, className = '' }) => (
  <p className={`mt-1 text-sm text-zinc-600 dark:text-zinc-400 ${className}`}>
    {children}
  </p>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3 ${className}`}>
    {children}
  </div>
);

export default Card;
