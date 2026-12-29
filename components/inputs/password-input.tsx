'use client';
import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import type { IInputProps } from '@/interfaces';
import { PASSWORD_MAX_LENGTH } from '@/helpers/password-policy';
import InputField from './input-field';

/** Same as `Input`, with an eye inside the box that shows or hides what is typed. */
export default function PasswordInput({ disabled, ...props }: Omit<IInputProps, 'type'>) {
  const [visible, setVisible] = useState(false);
  const action = visible ? 'Hide password' : 'Show password';

  return (
    <InputField
      maxLength={PASSWORD_MAX_LENGTH}
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      {...props}
      disabled={disabled}
      type={visible ? 'text' : 'password'}
      adornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
          aria-label={action}
          title={action}
          className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted outline-none transition hover:text-ink focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
        >
          {visible ? <FaEyeSlash aria-hidden /> : <FaEye aria-hidden />}
        </button>
      }
    />
  );
}
