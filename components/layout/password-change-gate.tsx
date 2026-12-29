'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserStatusEnum } from '@/enum';
import type { IUser } from '@/interfaces';
import { useAuth } from '@/providers';

export const NEW_PASSWORD_PATH = '/auth/new-password';

/** True while the account still has a password an administrator set or reset. */
export const mustChoosePassword = (user: IUser | null | undefined) =>
  Boolean(user && (user.mustResetPassword || user.status === UserStatusEnum.PENDING_RESET));

/** Keeps people with a temporary password on the choose-a-password screen until they pick their own. */
export default function PasswordChangeGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const blocked = mustChoosePassword(user);

  useEffect(() => {
    if (blocked) router.replace(NEW_PASSWORD_PATH);
  }, [blocked, router]);

  return blocked ? null : <>{children}</>;
}
