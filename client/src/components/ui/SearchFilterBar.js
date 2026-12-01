import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * Reusable Search + Filter bar with minimalist 1px borders.
 */
const SearchFilterBar = ({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = null,
  actions = null,
  onClear,
  hasActiveFilters = false,
  className = '',
}) => (
  <div
    className={`rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 ${className}`}
  >
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 py-2 pl-9 pr-8 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/15"
        />
        {searchValue && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {filters && <div className="flex flex-wrap items-center gap-2.5">{filters}</div>}

      {(actions || (hasActiveFilters && onClear)) && (
        <div className="flex items-center gap-2">
          {hasActiveFilters && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-md px-2.5 py-2 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              Reset
            </button>
          )}
          {actions}
        </div>
      )}
    </div>
  </div>
);

export default SearchFilterBar;
