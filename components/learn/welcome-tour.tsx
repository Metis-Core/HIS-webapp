'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { FaBell, FaCheckCircle, FaQuestionCircle } from 'react-icons/fa';
import { Button } from '@/components';
import { isTopDialog, releaseScrollLock } from '@/components/modals/top-dialog';
import { findGuide } from '@/content/training';
import { guideCover, hasMedia } from '@/content/training/media';
import { ButtonVariantEnum } from '@/enum';
import authService from '@/helpers/auth.service';
import { useAuth } from '@/providers';
import { ROLE_PATHS, ROLE_TITLE } from './role-paths';
import { useRememberWorkPage } from './use-back-to-work';

const OPEN_EVENT = 'metis:open-welcome-tour';
const BASICS = new Set(['getting-started', 'notifications']);

/** Opens the welcome tour again, e.g. from the Learning centre. */
export const openWelcomeTour = () => window.dispatchEvent(new Event(OPEN_EVENT));

/** A short first-sign-in tour for each role: their modules, staying on top of work, first tasks, and where help is. */
export default function WelcomeTour() {
  const { user, effectiveRole, refreshUser } = useAuth();
  const [replaying, setReplaying] = useState(false);
  const [closed, setClosed] = useState(false);
  const [slide, setSlide] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  // The tour is mounted on every work page, so it also notes the page for the Learning centre's Back to work.
  useRememberWorkPage(user?.id);

  const firstTime = Boolean(user && !user.onboardedAt && !user.mustResetPassword) && !closed;
  const open = replaying || firstTime;

  useEffect(() => {
    const replay = () => {
      setSlide(0);
      setReplaying(true);
    };
    window.addEventListener(OPEN_EVENT, replay);
    return () => window.removeEventListener(OPEN_EVENT, replay);
  }, []);

  const finish = async () => {
    setReplaying(false);
    setClosed(true);
    if (user && !user.onboardedAt) {
      try {
        await authService.completeOnboarding();
        await refreshUser();
      } catch {
        // Not recorded: the tour simply shows again at the next sign-in.
      }
    }
  };

  const latestFinish = useRef(finish);
  useEffect(() => {
    latestFinish.current = finish;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTopDialog(root.current)) void latestFinish.current();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      releaseScrollLock();
    };
  }, [open]);

  if (!open || !user || typeof document === 'undefined') return null;

  const role = effectiveRole ?? user.role;
  const path = ROLE_PATHS[role].map(findGuide).filter((guide) => guide !== undefined);
  const modules = path.filter((guide) => !BASICS.has(guide.slug));
  const firstTasks = modules
    .slice(0, 3)
    .flatMap((guide) => (guide.lessons[0] ? [{ guide, lesson: guide.lessons[0] }] : []));
  const name = user.firstName || user.username;

  const slides = [
    {
      title: `Welcome to Metis Care, ${name}`,
      image: guideCover('getting-started'),
      body: (
        <p>
          Metis Care runs the whole patient journey in one place — registration, triage, consultations, lab, imaging,
          pharmacy and billing. This one-minute tour shows what you&apos;ll use as a {ROLE_TITLE[role].toLowerCase()}.
        </p>
      ),
    },
    {
      title: 'Your modules',
      image: null,
      body: (
        <>
          <p>These are in the sidebar on the left. Each has a step-by-step guide in the Learning centre.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {modules.map((guide) => (
              <li key={guide.slug} className="rounded-lg border border-line px-3 py-2">
                <span className="font-semibold text-ink">{guide.entry.module}</span>
                <span className="block text-xs">{guide.tagline}</span>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: 'Never miss what needs you',
      image: guideCover('notifications'),
      body: (
        <ul className="flex flex-col gap-2">
          <li className="flex gap-2">
            <FaBell aria-hidden className="mt-1 shrink-0 text-brand" />
            When you sign in, a <strong className="text-ink">While you were away</strong> panel lists what happened:
            urgent items first, then messages and updates by module.
          </li>
          <li className="flex gap-2">
            <FaBell aria-hidden className="mt-1 shrink-0 text-brand" />
            The bell opens the same panel. Urgent items stay there — and remind you every 15 minutes — until you open
            them.
          </li>
          <li className="flex gap-2">
            <FaBell aria-hidden className="mt-1 shrink-0 text-brand" />
            Numbers on the sidebar show where new work is waiting.
          </li>
        </ul>
      ),
    },
    {
      title: 'Your first tasks',
      image: null,
      body: (
        <>
          <p>Start with these short lessons:</p>
          <ul className="mt-3 flex flex-col gap-2">
            {firstTasks.map(({ guide, lesson }) => (
              <li key={`${guide.slug}/${lesson.slug}`}>
                <Link
                  href={`/learn/${guide.slug}#${lesson.slug}`}
                  onClick={() => void finish()}
                  className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 hover:bg-surface"
                >
                  <span>
                    <span className="font-semibold text-ink">{lesson.title}</span>
                    <span className="block text-xs">
                      {guide.entry.module} · {lesson.minutes} min
                    </span>
                  </span>
                  <FaCheckCircle aria-hidden className="text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: 'Help is one click away',
      image: null,
      body: (
        <ul className="flex flex-col gap-2">
          <li className="flex gap-2">
            <FaQuestionCircle aria-hidden className="mt-1 shrink-0 text-brand" />
            The <strong className="text-ink">?</strong> button in the top bar opens the guide for the page you are on.
          </li>
          <li className="flex gap-2">
            <FaQuestionCircle aria-hidden className="mt-1 shrink-0 text-brand" />
            The <strong className="text-ink">Learning centre</strong> in the sidebar has every guide, with screenshots,
            short videos and tips. You can replay this tour from there.
          </li>
        </ul>
      ),
    },
  ];
  const current = slides[slide];
  const last = slide === slides.length - 1;

  return createPortal(
    <div
      ref={root}
      data-dialog-root
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-tour-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div aria-hidden className="absolute inset-0 bg-black/40" />
      <section className="relative z-10 flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface-raised shadow-2xl">
        {current.image && hasMedia(current.image) && (
          <Image
            src={current.image}
            alt=""
            width={1440}
            height={900}
            className="h-48 w-full object-cover object-top"
            priority
          />
        )}
        <div className="flex flex-col gap-3 overflow-y-auto p-6 text-sm leading-relaxed text-ink-muted">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            {slide + 1} of {slides.length}
          </p>
          <h2 id="welcome-tour-title" className="text-xl font-semibold text-ink">
            {current.title}
          </h2>
          {current.body}
        </div>
        <footer className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
          <button type="button" onClick={() => void finish()} className="text-sm text-ink-muted hover:text-ink">
            Skip tour
          </button>
          <div className="flex items-center gap-1.5" aria-hidden>
            {slides.map((item, index) => (
              <span
                key={item.title}
                className={`h-1.5 rounded-full transition-all ${index === slide ? 'w-5 bg-brand' : 'w-1.5 bg-line'}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {slide > 0 && (
              <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={() => setSlide(slide - 1)}>
                Back
              </Button>
            )}
            {last ? (
              <Button type="button" onClick={() => void finish()}>
                Finish
              </Button>
            ) : (
              <Button type="button" autoFocus onClick={() => setSlide(slide + 1)}>
                Next
              </Button>
            )}
          </div>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
