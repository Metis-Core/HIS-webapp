'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FaCheck, FaCheckCircle, FaPlayCircle, FaRoute } from 'react-icons/fa';
import { Button, Toggle } from '@/components';
import Segmented from '@/components/inputs/segmented';
import GuideCard from '@/components/learn/guide-card';
import { useGettingStartedHidden } from '@/components/learn/lesson-progress';
import { lessonHref, lessonsDone } from '@/components/learn/path-progress';
import { ROLE_TITLE } from '@/components/learn/role-paths';
import { useLearnPath } from '@/components/learn/use-learn-path';
import { openWelcomeTour } from '@/components/learn/welcome-tour';
import { TRAINING_GUIDES } from '@/content/training';
import { isGuideFor } from '@/content/training/catalogue';
import { hasMedia, lessonVideo } from '@/content/training/media';
import { ButtonVariantEnum } from '@/enum';

type Scope = 'mine' | 'all';

const SCOPES: { value: Scope; label: string }[] = [
  { value: 'mine', label: 'My modules' },
  { value: 'all', label: 'All modules' },
];

const LESSONS = TRAINING_GUIDES.flatMap((guide) => guide.lessons.map((lesson) => ({ guide, lesson })));
const VIDEOS = LESSONS.filter(({ guide, lesson }) => hasMedia(lessonVideo(guide.slug, lesson.slug))).length;
const MINUTES = LESSONS.reduce((total, { lesson }) => total + lesson.minutes, 0);

const PRIMARY_LINK =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover';

/** The Learning centre home: the user's path, every module's guide and the welcome tour. */
export default function LearnPage() {
  const { user, role, done, progress } = useLearnPath();
  const { hidden, setHidden } = useGettingStartedHidden(user?.id);
  const [scope, setScope] = useState<Scope>('mine');
  const { next } = progress;
  const guides = scope === 'mine' ? TRAINING_GUIDES.filter((guide) => isGuideFor(guide.entry, role)) : TRAINING_GUIDES;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-line bg-surface-raised p-6 shadow-sm">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Learn Metis Care in minutes</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Short, step-by-step lessons for every part of the system, with screenshots and screen recordings. Start with
            your path, or search at the top of the page for the task you need to do.
          </p>
          <p className="text-xs text-ink-muted">
            {TRAINING_GUIDES.length} modules · {LESSONS.length} lessons · about {MINUTES} min
            {VIDEOS > 0 && ` · ${VIDEOS} videos`}
          </p>
          {progress.finished && (
            <p className="flex items-center gap-2 text-sm font-medium text-ink">
              <FaCheckCircle aria-hidden className="text-normal" /> You&apos;ve finished your path. Well done.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={openWelcomeTour}>
            <FaPlayCircle aria-hidden /> Replay welcome tour
          </Button>
          {next && (
            <Link href={lessonHref(next.guide.slug, next.lesson.slug)} className={PRIMARY_LINK}>
              Continue: {next.lesson.title}
            </Link>
          )}
          {!next && !progress.finished && (
            <Link href="/learn/getting-started" className={PRIMARY_LINK}>
              Start with the basics
            </Link>
          )}
        </div>
      </section>

      {role && progress.guides.length > 0 && (
        <section aria-labelledby="learning-path" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="learning-path" className="flex items-center gap-2 text-lg font-semibold text-ink">
              <FaRoute aria-hidden className="text-brand" /> Your path as a {ROLE_TITLE[role].toLowerCase()}
            </h3>
            <span className="text-sm text-ink-muted">
              {progress.done} of {progress.total} lessons done
            </span>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {progress.guides.map(({ guide, done: count, total }, index) => {
              const complete = total > 0 && count === total;
              const upNext = next?.guide.slug === guide.slug;
              return (
                <li key={guide.slug}>
                  <Link
                    href={`/learn/${guide.slug}`}
                    className={`flex h-full items-start gap-3 rounded-xl border bg-surface-raised p-4 transition hover:bg-surface ${
                      upNext ? 'border-brand' : 'border-line'
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        complete ? 'bg-normal text-white' : 'bg-brand-soft text-brand'
                      }`}
                    >
                      {complete ? <FaCheck className="h-3 w-3" /> : index + 1}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-ink">{guide.entry.module}</span>
                      <span className="text-xs text-ink-muted">
                        {complete ? 'Finished' : `${count} of ${total} lessons done`}
                        {upNext && ' · Up next'}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Toggle
            checked={!hidden}
            onChange={(show) => setHidden(!show)}
            label="Show Getting started on my dashboard"
          />
        </section>
      )}

      <section aria-labelledby="all-guides" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 id="all-guides" className="text-lg font-semibold text-ink">
            Guides
          </h3>
          <div className="w-72">
            <Segmented options={SCOPES} value={scope} onChange={setScope} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {guides.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} completed={lessonsDone(guide, done)} />
          ))}
        </div>
      </section>
    </div>
  );
}
