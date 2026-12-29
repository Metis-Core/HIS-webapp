'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaArrowLeft, FaBars, FaCheckCircle, FaSearch, FaTimes } from 'react-icons/fa';
import { isTopDialog, releaseScrollLock } from '@/components/modals/top-dialog';
import AccountMenu from './account-menu';
import LearnNav from './learn-nav';
import LessonSearch from './lesson-search';
import { ROLE_TITLE } from './role-paths';
import { useBackToWork } from './use-back-to-work';
import { useFocusTrap } from './use-focus-trap';
import { useLearnPath } from './use-learn-path';
import WelcomeTour from './welcome-tour';

const WIDE = '(min-width: 1024px)';

/** The Learning centre's own frame: top bar, lesson navigation and the page, without the app's sidebar and header. */
export default function LearnShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, role, progress } = useLearnPath();
  const backToWork = useBackToWork(user?.id);
  // The phone menu belongs to the page it was opened on, so going to another page closes it.
  const [menuPage, setMenuPage] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const menuOpen = menuPage === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawerRoot = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useFocusTrap(drawer, menuOpen);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setMenuPage(null);
    if (returnFocus) menuButton.current?.focus();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const wide = window.matchMedia(WIDE);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTopDialog(drawerRoot.current)) closeMenu(true);
    };
    const onWidthChange = () => {
      if (wide.matches) closeMenu(false);
    };
    document.addEventListener('keydown', onKeyDown);
    wide.addEventListener('change', onWidthChange);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      wide.removeEventListener('change', onWidthChange);
      releaseScrollLock();
    };
  }, [menuOpen, closeMenu]);

  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <a
        href="#learn-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface-raised focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-surface-raised/95 backdrop-blur-sm">
        <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 lg:px-6">
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuPage(pathname)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-label="Open the lesson menu"
            className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink lg:hidden"
          >
            <FaBars aria-hidden className="h-4 w-4" />
          </button>
          <Image
            src="/logo.png"
            alt="Suubi Medical Centre"
            width={192}
            height={128}
            priority
            className="hidden h-10 w-auto sm:block"
          />
          <h1 className="shrink-0 text-base font-semibold tracking-tight text-ink sm:text-lg">
            <Link href="/learn" className="rounded-sm hover:text-brand">
              Learning centre
            </Link>
          </h1>

          <div className="ml-4 hidden max-w-md flex-1 md:block lg:ml-8">
            <LessonSearch />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearching(!searching)}
              aria-expanded={searching}
              aria-label={searching ? 'Close search' : 'Search lessons'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink md:hidden"
            >
              {searching ? <FaTimes aria-hidden className="h-4 w-4" /> : <FaSearch aria-hidden className="h-4 w-4" />}
            </button>

            {role && progress.total > 0 && (
              <p
                title={`Your path as a ${ROLE_TITLE[role].toLowerCase()}`}
                className="hidden items-center gap-2 text-xs text-ink-muted lg:flex"
              >
                {progress.finished ? (
                  <FaCheckCircle aria-hidden className="h-3.5 w-3.5 text-normal" />
                ) : (
                  <span aria-hidden className="h-1.5 w-16 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-normal" style={{ width: `${percent}%` }} />
                  </span>
                )}
                <span>
                  <span className="sr-only">Your path: </span>
                  {progress.finished
                    ? `All ${progress.total} lessons done`
                    : `${progress.done} of ${progress.total} lessons`}
                </span>
              </p>
            )}

            <Link
              href={backToWork}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface-raised px-3 text-sm font-medium text-ink transition hover:bg-surface"
            >
              <FaArrowLeft aria-hidden className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only">Back to work</span>
            </Link>
            <AccountMenu backToWork={backToWork} />
          </div>
        </div>

        {searching && (
          <div className="border-t border-line px-4 py-3 md:hidden">
            <LessonSearch autoFocus onNavigate={() => setSearching(false)} />
          </div>
        )}
      </header>

      <div className="flex flex-1">
        <div className="hidden w-72 shrink-0 border-r border-line bg-surface-raised lg:block">
          <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <LearnNav />
          </div>
        </div>

        <main id="learn-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <div className="w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>

      {menuOpen && (
        <div ref={drawerRoot} data-dialog-root className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close the lesson menu"
            onClick={() => closeMenu(true)}
            className="absolute inset-0 bg-black/40"
          />
          <div
            ref={drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Lesson menu"
            className="relative flex h-full w-80 max-w-[85vw] flex-col bg-surface-raised shadow-2xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
              <span className="text-sm font-semibold text-ink">Learning centre</span>
              <button
                type="button"
                onClick={() => closeMenu(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-ink-muted hover:bg-surface hover:text-ink"
              >
                <FaTimes aria-hidden className="h-3.5 w-3.5" /> Close
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <LearnNav onNavigate={() => closeMenu(false)} />
            </div>
          </div>
        </div>
      )}

      <WelcomeTour />
    </div>
  );
}
