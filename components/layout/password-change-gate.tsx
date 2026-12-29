'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { mustChoosePassword, NEW_PASSWORD_PATH, withNext } from '@/helpers/next-path';
import { useAuth } from '@/providers';

export { mustChoosePassword, NEW_PASSWORD_PATH };

/** Keeps people with a temporary password on the choose-a-password screen until they pick their own. */
export default function PasswordChangeGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const blocked = mustChoosePassword(user);

  useEffect(() => {
    if (!blocked) return;
    const { pathname, search } = window.location;
    router.replace(withNext(NEW_PASSWORD_PATH, `${pathname}${search}`));
  }, [blocked, router]);

  return blocked ? null : <>{children}</>;
}
