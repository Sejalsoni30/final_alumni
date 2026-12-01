import React, { useState } from 'react';
import { X } from 'lucide-react';

const baseFieldClass =
  'w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 transition-colors duration-150 focus:border-primary-600 dark:focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-600/15 disabled:cursor-not-allowed disabled:opacity-60';

const FieldShell = ({ id, label, error, hint, required, className = '', children }) => (
  <div className={className}>
    {label && (
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
      >
        {label}
        {required && <span className="ml-0.5 text-red-600 dark:text-red-400">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
        {error}
      </p>
    ) : (
      hint && <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
    )}
  </div>
);

const renderFieldIcon = (icon) => {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  const IconComp = icon;
  return <IconComp className="h-4 w-4" strokeWidth={1.75} />;
};

export const Input = React.forwardRef(
  (
    {
      id,
      label,
      error,
      hint,
      required,
      leftIcon,
      rightElement,
      className = '',
      inputClassName = '',
      ...props
    },
    ref
  ) => (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        {leftIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
            {renderFieldIcon(leftIcon)}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          className={`${baseFieldClass} ${leftIcon ? 'pl-9' : ''} ${
            rightElement ? 'pr-10' : ''
          } ${error ? 'border-red-500 dark:border-red-500' : ''} ${inputClassName}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">{rightElement}</div>
        )}
      </div>
    </FieldShell>
  )
);

Input.displayName = 'Input';

export const Select = React.forwardRef(
  ({ id, label, error, hint, required, className = '', selectClassName = '', children, ...props }, ref) => (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <select
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        className={`${baseFieldClass} ${error ? 'border-red-500 dark:border-red-500' : ''} ${selectClassName}`}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  )
);

Select.displayName = 'Select';

export const Textarea = React.forwardRef(
  ({ id, label, error, hint, required, rows = 4, className = '', textareaClassName = '', ...props }, ref) => (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`${baseFieldClass} resize-y ${error ? 'border-red-500 dark:border-red-500' : ''} ${textareaClassName}`}
        {...props}
      />
    </FieldShell>
  )
);

Textarea.displayName = 'Textarea';

/**
 * Tag input for skills (Enter or comma to add, Backspace or click X to remove).
 */
export const TagInput = ({
  id,
  label,
  tags = [],
  onChange,
  placeholder = 'Type a skill and press Enter...',
  hint,
  error,
  disabled = false,
  className = '',
}) => {
  const [draft, setDraft] = useState('');

  const addTag = (raw) => {
    const cleaned = raw.trim().replace(/,$/, '');
    if (!cleaned) return;
    if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      onChange([...tags, cleaned]);
    }
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (target) => {
    onChange(tags.filter((t) => t !== target));
  };

  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <div
        className={`flex flex-wrap items-center gap-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1.5 focus-within:border-primary-600 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-600/15 ${
          disabled ? 'opacity-60' : ''
        }`}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-100"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}
        <input
          id={id}
          type="text"
          value={draft}
          disabled={disabled}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(draft)}
          placeholder={tags.length === 0 ? placeholder : 'Add another...'}
          className="min-w-[140px] flex-1 bg-transparent py-1 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
        />
      </div>
    </FieldShell>
  );
};
