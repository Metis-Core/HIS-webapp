'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FaBars, FaQuestionCircle } from 'react-icons/fa';
import { guideForPath } from '@/content/training/catalogue';
import AvailabilityChip from '@/components/availability/availability-chip';
import NotificationsBell from './notifications-bell';
import { useAuth, useSidebar } from '@/providers';
import { roleInGroup } from '@/helpers/role-groups';
import { pageTitle } from './nav-items';

const closeMenu = (menu: HTMLDetailsElement | null) => {
  if (menu?.open) menu.open = false;
};

export default function Header({ standalone = false }: { standalone?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, effectiveRole, logout } = useAuth();
  const { toggle } = useSidebar();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const isAdmin = roleInGroup(user?.role, 'ADMINS');

  const choose = (action: () => unknown) => () => {
    closeMenu(menuRef.current);
    void action();
  };

  useEffect(() => {
    closeMenu(menuRef.current);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu(menuRef.current);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.open) return;
      if (!menuRef.current.contains(event.target as Node)) closeMenu(menuRef.current);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const initials = (user?.firstName?.[0] ?? '') + (user?.lastName?.[0] ?? user?.username?.[0] ?? '');

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b border-slate-200/80 bg-white/95 px-6 backdrop-blur-sm">
      <button
        type="button"
        onClick={toggle}
        aria-label="Open navigation"
        className={`-ml-2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-green-50 hover:text-green-700 lg:hidden ${
          standalone ? 'hidden' : ''
        }`}
      >
        <FaBars aria-hidden className="h-4 w-4" />
      </button>
      {standalone && (
        <Image src="/logo.png" alt="Suubi Medical Centre" width={192} height={128} priority className="h-10 w-auto" />
      )}
      <h1 className="text-lg font-semibold tracking-tight text-slate-900">
        {standalone ? 'Home' : pageTitle(pathname)}
      </h1>

      <div className="ml-auto" />

      {user && <AvailabilityChip />}

      <HelpButton pathname={pathname} />

      <NotificationsBell />

      <details ref={menuRef} className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-surface [&::-webkit-details-marker]:hidden">
          <span className="sr-only">Account menu</span>
          <span
            aria-hidden
            className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-semibold uppercase text-white"
          >
            {initials || '?'}
          </span>
        </summary>

        <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-lg border border-line bg-surface-raised py-1 shadow-lg">
          <div className="border-b border-line px-3 py-2">
            <p className="truncate text-sm font-medium text-ink">
              {user?.firstName} {user?.lastName || user?.username}
            </p>
            <p className="truncate text-xs text-ink-muted">
              {effectiveRole && effectiveRole !== user?.role
                ? `Viewing as ${effectiveRole.replaceAll('_', ' ')}`
                : user?.role}
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={choose(() => router.push('/'))}
              className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface"
            >
              Switch role
            </button>
          )}
          <button
            type="button"
            onClick={choose(() => router.push('/settings'))}
            className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface"
          >
            Settings
          </button>
          <button
            type="button"
            onClick={choose(logout)}
            className="block w-full px-3 py-2 text-left text-sm text-critical hover:bg-critical-soft"
          >
            Logout
          </button>
        </div>
      </details>
    </header>
  );
}

/** Opens the Learning centre guide for the current page. */
function HelpButton({ pathname }: { pathname: string }) {
  const guide = guideForPath(pathname);
  const label = guide ? `Help and training: ${guide.module}` : 'Learning centre';
  return (
    <Link
      href={guide ? `/learn/${guide.slug}` : '/learn'}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface hover:text-ink"
    >
      <FaQuestionCircle aria-hidden className="h-4 w-4" />
    </Link>
  );
}
