import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Minimalist responsive table with 1px hairline borders.
 */
export const Table = ({ columns = [], rows = [], keyField = '_id', className = '' }) => (
  <div
    className={`overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 ${className}`}
  >
    <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-left text-sm">
      <thead className="bg-zinc-50 dark:bg-zinc-950/60">
        <tr>
          {columns.map((col) => (
            <th
              key={col.key}
              scope="col"
              className={`px-4 py-3 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 ${
                col.headerClassName || ''
              }`}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {rows.map((row, idx) => (
          <tr
            key={row[keyField] || idx}
            className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors duration-150"
          >
            {columns.map((col) => (
              <td
                key={col.key}
                className={`px-4 py-3.5 text-zinc-700 dark:text-zinc-300 ${col.cellClassName || ''}`}
              >
                {col.render ? col.render(row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/**
 * Minimalist pagination bar.
 */
export const Pagination = ({ page = 1, pages = 1, onPageChange, className = '' }) => {
  if (pages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800 pt-4 ${className}`}
    >
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Page <span className="font-medium text-zinc-900 dark:text-zinc-100">{page}</span> of{' '}
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{pages}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
};
