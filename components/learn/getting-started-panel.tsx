'use client';

import { useId } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { FaCheckCircle, FaEyeSlash, FaGraduationCap, FaPlayCircle } from 'react-icons/fa';
import { Button } from '@/components';
import { ButtonVariantEnum } from '@/enum';
import { useGettingStartedHidden } from './lesson-progress';
import { lessonHref } from './path-progress';
import { asRole } from './role-paths';
import { useLearnPath } from './use-learn-path';
import { openWelcomeTour } from './welcome-tour';

const PRIMARY_LINK =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover';
const SECONDARY_LINK =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-surface-raised px-3.5 py-2 text-sm font-medium text-ink ring-1 ring-line transition hover:bg-surface';

/** Top of the dashboard: the role's learning path, the next lesson and the ways into the Learning centre. */
export default function GettingStartedPanel() {
  const titleId = useId();
  const { user, role, progress } = useLearnPath();
  const { hidden, setHidden } = useGettingStartedHidden(user?.id);

  if (!user || !role || hidden || progress.guides.length === 0) return null;

  const hide = () => {
    setHidden(true);
    toast('Getting started hidden', {
      description: 'Show it again from the Learning centre home.',
      action: { label: 'Undo', onClick: () => setHidden(false) },
    });
  };

  const hideButton = (
    <button
      type="button"
      onClick={hide}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-ink-muted transition hover:bg-surface hover:text-ink"
    >
      <FaEyeSlash aria-hidden className="h-3.5 w-3.5" /> Hide
    </button>
  );

  if (progress.finished) {
    return (
      <section
        aria-labelledby={titleId}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-raised px-5 py-3 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <FaCheckCircle aria-hidden className="h-4 w-4 text-normal" />
          <h2 id={titleId} className="font-semibold text-ink">
            You&apos;ve finished your path
          </h2>
          <span className="text-ink-muted">All {progress.total} lessons done</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/learn" className={SECONDARY_LINK}>
            Open the Learning centre
          </Link>
          {hideButton}
        </div>
      </section>
    );
  }

  const { next } = progress;
  const percent = Math.round((progress.done / progress.total) * 100);

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface-raised p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <FaGraduationCap aria-hidden /> Getting started
          </p>
          <h2 id={titleId} className="text-lg font-semibold text-ink">
            Your path as {asRole(role)}
          </h2>
          <p className="text-sm text-ink-muted">
            {progress.done} of {progress.total} lessons done · about {progress.minutesLeft} min to go
          </p>
        </div>
        {hideButton}
      </div>

      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-normal" style={{ width: `${percent}%` }} />
      </div>

      <ol className="flex flex-wrap gap-2">
        {progress.guides.map(({ guide, done, total }, index) => {
          const complete = total > 0 && done === total;
          const upNext = next?.guide.slug === guide.slug;
          return (
            <li key={guide.slug}>
              <Link
                href={`/learn/${guide.slug}`}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition hover:bg-surface ${
                  upNext ? 'border-brand bg-brand-soft font-medium text-brand' : 'border-line text-ink'
                }`}
              >
                {complete ? (
                  <FaCheckCircle aria-hidden className="h-3.5 w-3.5 text-normal" />
                ) : (
                  <span aria-hidden className="tabular-nums text-ink-muted">
                    {index + 1}.
                  </span>
                )}
                {guide.entry.module}
                <span className="tabular-nums text-ink-muted">
                  {complete ? 'Done' : `${done}/${total}`}
                  <span className="sr-only">
                    {complete ? '' : ' lessons done'}
                    {upNext ? ', up next' : ''}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        {next && (
          <Link href={lessonHref(next.guide.slug, next.lesson.slug)} className={PRIMARY_LINK}>
            Continue: {next.lesson.title}
          </Link>
        )}
        <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={openWelcomeTour}>
          <FaPlayCircle aria-hidden /> Replay welcome tour
        </Button>
        <Link href="/learn" className={SECONDARY_LINK}>
          Open the Learning centre
        </Link>
      </div>
    </section>
  );
}
