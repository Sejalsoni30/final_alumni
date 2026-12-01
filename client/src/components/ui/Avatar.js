import React from 'react';
import { resolveAssetUrl } from '../../services/apiClient';

const SIZE_CLASSES = {
  xs: 'h-7 w-7 text-xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-xl',
};

/**
 * Minimalist user avatar with clean monochrome initials fallback.
 */
const Avatar = ({ src, name = '', size = 'md', className = '' }) => {
  const resolved = resolveAssetUrl(src);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name || 'User avatar'}
        className={`${sizeClass} shrink-0 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name || 'User avatar'}
      className={`${sizeClass} shrink-0 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-700 dark:text-zinc-200 ${className}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
