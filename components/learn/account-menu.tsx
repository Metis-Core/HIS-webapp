'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { FaArrowLeft, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '@/providers';
import { ROLE_TITLE } from './role-paths';

/** The user's initials open their name and role, Back to work and Sign out. */
export default function AccountMenu({ backToWork }: { backToWork: string }) {
  const { user, effectiveRole, logout } = useAuth();
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const details = menu.current;
      if (event.key !== 'Escape' || !details?.open) return;
      if (details.contains(document.activeElement)) details.querySelector('summary')?.focus();
      details.open = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      const details = menu.current;
      if (details?.open && !details.contains(event.target as Node)) details.open = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || '';
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? user?.username?.[0] ?? ''}`;
  const viewingAs = user && effectiveRole && effectiveRole !== user.role ? ROLE_TITLE[effectiveRole] : null;

  return (
    <details ref={menu} className="relative">
      <summary
        aria-label={name ? `Account: ${name}` : 'Account'}
        className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full bg-brand text-xs font-semibold uppercase text-white transition hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden"
      >
        {initials || '?'}
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-lg border border-line bg-surface-raised py-1 shadow-lg">
        <div className="border-b border-line px-3 py-2">
          <p className="truncate text-sm font-medium text-ink">{name || 'Signed in'}</p>
          {user && (
            <p className="truncate text-xs text-ink-muted">
              {ROLE_TITLE[user.role]}
              {viewingAs && ` · viewing as ${viewingAs.toLowerCase()}`}
            </p>
          )}
        </div>
        <Link href={backToWork} className="flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-surface">
          <FaArrowLeft aria-hidden className="h-3.5 w-3.5 text-ink-muted" /> Back to work
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-critical hover:bg-critical-soft"
        >
          <FaSignOutAlt aria-hidden className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>
    </details>
  );
}
