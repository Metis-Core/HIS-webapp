import type { Metadata } from 'next';
import PasswordChangeGate from '@/components/layout/password-change-gate';
import LearnShell from '@/components/learn/learn-shell';

export const metadata: Metadata = {
  title: 'Learning centre · Metis Care',
  description: 'Short, step-by-step lessons for every part of Metis Care.',
};

export default function LearnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <PasswordChangeGate>
      <LearnShell>{children}</LearnShell>
    </PasswordChangeGate>
  );
}
