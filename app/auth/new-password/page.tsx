import { Suspense } from 'react';
import type { Metadata } from 'next';
import NewPasswordForm from './new-password-form';

export const metadata: Metadata = {
  title: 'Choose a new password · Metis Healthcare',
};

export default function NewPasswordPage() {
  return (
    <Suspense fallback={null}>
      <NewPasswordForm />
    </Suspense>
  );
}
