import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-primary-600 text-white border border-transparent hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600',
  secondary:
    'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800',
  ghost:
    'bg-transparent text-zinc-700 dark:text-zinc-300 border border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/80 hover:text-zinc-900 dark:hover:text-zinc-100',
  danger:
    'bg-red-600 text-white border border-transparent hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs rounded-md',
  md: 'px-4 py-2 text-sm rounded-md',
  lg: 'px-5 py-2.5 text-sm rounded-lg',
};

/**
 * Renders either a pre-built icon element (<Icon />) or a component reference (Icon).
 */
const renderButtonIcon = (icon) => {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  const IconComp = icon;
  return <IconComp className="h-4 w-4 shrink-0" strokeWidth={1.75} />;
};

/**
 * Minimalist button primitive with loading state and accessible focus ring.
 */
const Button = React.forwardRef(
  (
    {
      children,
      type = 'button',
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      className = '',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 ease-out active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 ${
          VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
        } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          renderButtonIcon(leftIcon)
        )}
        <span>{children}</span>
        {!loading && renderButtonIcon(rightIcon)}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
