'use client';

import { Suspense, useRef, useState, type RefObject } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useFormikContext } from 'formik';
import { toast } from 'sonner';
import * as Yup from 'yup';
import { Button, Form, FormInput, MetisFooter } from '@/components';
import NewHereGuide from '@/components/learn/new-here-guide';
import { NEXT_PARAM } from '@/helpers/next-path';
import type { IAuthError } from '@/interfaces';
import { useAuth } from '@/providers';
import ForgotPasswordDialog from './forgot-password-dialog';
import { FormAlert } from './form-alert';

interface LoginFormValues {
  identifier: string;
  password: string;
}

const schema = Yup.object({
  identifier: Yup.string().trim().required('Username or email is required'),
  password: Yup.string().required('Password is required'),
});

const initialValues: LoginFormValues = { identifier: '', password: '' };

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <SignIn />
    </Suspense>
  );
}

function SignIn() {
  const { login } = useAuth();
  const next = useSearchParams().get(NEXT_PARAM);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotFor, setForgotFor] = useState<string | null>(null);
  const forgotButton = useRef<HTMLButtonElement>(null);

  const handleSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    setLoading(true);
    try {
      await login(values, next);
      toast.success('Signed in');
    } catch (err: unknown) {
      setSubmitError((err as IAuthError | undefined)?.message ?? 'Invalid credentials. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const closeForgot = () => {
    setForgotFor(null);
    forgotButton.current?.focus();
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 p-4 sm:p-6">
      <div className="grid w-full max-w-5xl min-h-[540px] overflow-hidden rounded-xl border border-line bg-surface-raised md:grid-cols-2">
        <div className="relative hidden min-h-[540px] md:block">
          <Image src="/auth.jpg" alt="" fill className="object-cover object-[center_30%]" priority sizes="50vw" />
          <div className="absolute inset-0 bg-linear-to-t from-brand/95 via-brand/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
            <h2 className="max-w-sm text-2xl font-semibold leading-snug tracking-tight">Care that stays connected</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/85">
              Access patient records, clinical workflows, and day-to-day hospital operations in one secure place.
            </p>
            <p className="mt-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-white/70">
              Powered by
              <span className="inline-flex items-center rounded-md bg-white/95 px-2 py-1">
                <img src="/logo-dark.png" alt="Metis Analytica" className="h-3.5 w-auto" />
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-8 px-6 py-10 sm:px-10">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/logo2.png"
              alt="Suubi Medical Centre"
              width={160}
              height={160}
              className="h-20 w-auto object-contain"
              priority
            />
            <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">Sign in</h1>
            <p className="mt-1 text-sm text-ink-muted">Enter your credentials to continue</p>
          </div>

          <Form
            initialValues={initialValues}
            validationSchema={schema}
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
          >
            <FormInput
              name="identifier"
              label="Username or email"
              placeholder="Enter username or email"
              autoComplete="username"
              required
            />
            <FormInput
              name="password"
              type="password"
              label="Password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            {submitError && <FormAlert>{submitError}</FormAlert>}
            <div className="flex justify-end">
              <ForgotPasswordButton buttonRef={forgotButton} onOpen={setForgotFor} />
            </div>
            <Button type="submit" loading={loading} className="mt-1 w-full">
              Sign in
            </Button>
          </Form>

          <NewHereGuide />
          <p className="text-center text-xs text-ink-muted">Authorized staff only.</p>
        </div>
      </div>
      <MetisFooter />
      {forgotFor !== null && <ForgotPasswordDialog initialIdentifier={forgotFor} onClose={closeForgot} />}
    </div>
  );
}

/** Inside the sign-in form so the dialog can start with whatever was typed as the username. */
function ForgotPasswordButton({
  buttonRef,
  onOpen,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  onOpen: (identifier: string) => void;
}) {
  const { values } = useFormikContext<LoginFormValues>();
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-haspopup="dialog"
      onClick={() => onOpen(values.identifier.trim())}
      className="text-sm font-medium text-primary hover:text-primary-hover"
    >
      Forgot password?
    </button>
  );
}
