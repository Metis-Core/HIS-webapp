'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button, Input, MetisFooter } from '@/components';
import PasswordChecklist from '@/components/forms/password-checklist';
import PasswordMatch from '@/components/forms/password-match';
import authService from '@/helpers/auth.service';
import { extractErrorMessage } from '@/helpers/errors';
import { mustChoosePassword, NEXT_PARAM, signInDestination, withNext } from '@/helpers/next-path';
import { isValidPassword } from '@/helpers/password-policy';
import { usePasswordPolicy } from '@/hooks';
import { useAuth } from '@/providers';
import { FormAlert } from '../form-alert';

const EMPTY = { temporary: '', chosen: '', confirm: '' };

export default function NewPasswordForm() {
  const router = useRouter();
  const next = useSearchParams().get(NEXT_PARAM);
  const { user, isLoading, isRolePicked, refreshUser, logout } = useAuth();
  const { minLength } = usePasswordPolicy();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Signed-out visitors sign in first; anyone who already has their own password carries on.
  useEffect(() => {
    if (isLoading) return;
    if (!user) router.replace(withNext('/auth', next));
    else if (!mustChoosePassword(user)) router.replace(signInDestination(user, next, isRolePicked));
  }, [isLoading, user, next, isRolePicked, router]);

  if (!user || !mustChoosePassword(user)) return null;

  const context = {
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  };

  const set = (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((s) => ({ ...s, [field]: e.target.value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = !values.temporary
      ? 'Enter the temporary password your administrator gave you'
      : !isValidPassword(values.chosen, minLength, context)
        ? 'Your new password does not meet the rules'
        : values.chosen !== values.confirm
          ? 'The new passwords do not match'
          : null;
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await authService.changePassword(values.temporary, values.chosen);
      toast.success('Password saved');
      await refreshUser();
    } catch (err: unknown) {
      setError(extractErrorMessage(err, "Couldn't change your password — try again"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 p-4 sm:p-6">
      <main className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-line bg-surface-raised px-6 py-8 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/logo2.png"
            alt="Suubi Medical Centre"
            width={160}
            height={160}
            className="h-16 w-auto object-contain"
            priority
          />
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">Choose a new password</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Your administrator gave you a temporary password. Choose your own to continue.
          </p>
        </div>

        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Input
            label="Temporary password"
            name="temporary-password"
            type="password"
            autoComplete="current-password"
            required
            value={values.temporary}
            onChange={set('temporary')}
          />
          <Input
            label="New password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            required
            value={values.chosen}
            onChange={set('chosen')}
          />
          <Input
            label="Confirm new password"
            name="confirm-new-password"
            type="password"
            autoComplete="new-password"
            required
            value={values.confirm}
            onChange={set('confirm')}
          />
          <PasswordMatch password={values.chosen} confirm={values.confirm} />
          <PasswordChecklist value={values.chosen} context={context} />
          {error && <FormAlert>{error}</FormAlert>}
          <Button type="submit" loading={busy} className="w-full">
            Save and continue
          </Button>
        </form>

        <p className="text-center text-sm text-ink-muted">
          Signed in as <span className="font-medium text-ink">{user.username}</span>.{' '}
          <button
            type="button"
            onClick={() => void logout()}
            className="font-medium text-primary hover:text-primary-hover"
          >
            Sign out
          </button>
        </p>
      </main>
      <MetisFooter />
    </div>
  );
}
