'use client';
import { useId } from 'react';
import type { IInputProps } from '@/interfaces';

interface IInputFieldProps extends IInputProps {
  /** Sits inside the right edge of the box; the field keeps room for it. */
  adornment?: React.ReactNode;
}

/** The label, box and error text shared by `Input` and `PasswordInput`. */
export default function InputField({
  label,
  error,
  className = '',
  id,
  required,
  adornment,
  ...props
}: IInputFieldProps) {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-ink-muted">
          {label}
          {required && (
            <span aria-hidden className="ml-0.5 text-critical">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          aria-required={required || undefined}
          className={`w-full rounded-lg border bg-surface-raised px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 outline-none transition focus:border-brand focus:ring-1 focus:ring-brand ${
            adornment ? 'pr-10' : ''
          } ${error ? 'border-critical focus:border-critical focus:ring-critical' : 'border-line'} ${className}`}
          {...props}
        />
        {adornment}
      </div>
      {error && <span className="text-xs text-critical">{error}</span>}
    </div>
  );
}
