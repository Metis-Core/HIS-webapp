'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Button, Input, Modal } from '@/components';
import { useFocusTrap } from '@/components/learn/use-focus-trap';
import { ButtonVariantEnum } from '@/enum';
import authService from '@/helpers/auth.service';
import { extractErrorMessage } from '@/helpers/errors';
import { FormAlert, FormNotice } from './form-alert';

const RESET_REQUESTED_MESSAGE =
  "If that account exists, your administrators have been asked to reset your password. They'll give you a temporary password, and you'll choose your own when you sign in.";

interface ForgotPasswordDialogProps {
  /** What was typed in the sign-in form, if anything. */
  initialIdentifier: string;
  onClose: () => void;
}

/** Asks the administrators for a new password; mounted only while open, so it starts fresh each time. */
export default function ForgotPasswordDialog({ initialIdentifier, onClose }: ForgotPasswordDialogProps) {
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  useFocusTrap(content, true, '[role="dialog"]');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = identifier.trim();
    if (!value) {
      setError('Enter your username or email');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await authService.requestPasswordReset(value);
      setSent(true);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, "Couldn't send the request — try again"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Forgot your password?">
      <div ref={content}>
        {sent ? (
          <div className="flex flex-col gap-4">
            <FormNotice>{RESET_REQUESTED_MESSAGE}</FormNotice>
            <div className="flex justify-end">
              <Button type="button" autoFocus onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <p className="text-sm text-ink-muted">
              Enter your username or email and we&apos;ll ask your administrators to reset your password.
            </p>
            <Input
              label="Username or email"
              name="reset-identifier"
              autoComplete="username"
              autoFocus
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
            {error && <FormAlert>{error}</FormAlert>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={busy}>
                Send request
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
