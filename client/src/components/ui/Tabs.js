import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Minimalist segmented or underline Tabs component.
 */
export const Tabs = ({
  items = [],
  value,
  onChange,
  variant = 'segmented',
  className = '',
}) => {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={`flex items-center gap-6 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto ${className}`}
      >
        {items.map((item) => {
          const isActive = item.value === value;
          const Icon = item.icon;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(item.value)}
              className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? 'border-primary-600 text-zinc-900 dark:border-primary-400 dark:text-zinc-100'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {Icon && <Icon className="h-4 w-4" strokeWidth={1.75} />}
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900 p-1 ${className}`}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        const Icon = item.icon;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-all duration-150 ${
              isActive
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-subtle'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="text-[11px] opacity-70">({item.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

/**
 * Accessible Accordion for FAQ and collapsible details.
 */
export const Accordion = ({ items = [], defaultOpenIndex = 0, className = '' }) => {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);

  return (
    <div
      className={`divide-y divide-zinc-200 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 ${className}`}
    >
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.id || item.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors duration-150"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 ${
                  isOpen ? 'rotate-180 text-primary-600 dark:text-primary-400' : ''
                }`}
                strokeWidth={1.75}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
