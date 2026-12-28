'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FaGraduationCap, FaPlayCircle, FaRoute, FaSearch } from 'react-icons/fa';
import { Button, EmptyState, Input } from '@/components';
import Segmented from '@/components/inputs/segmented';
import GuideCard from '@/components/learn/guide-card';
import { lessonId, useLessonProgress } from '@/components/learn/lesson-progress';
import { ROLE_PATHS, ROLE_TITLE } from '@/components/learn/role-paths';
import { openWelcomeTour } from '@/components/learn/welcome-tour';
import { findGuide, searchLessons, TRAINING_GUIDES } from '@/content/training';
import { isGuideFor } from '@/content/training/catalogue';
import { hasMedia, lessonVideo } from '@/content/training/media';
import { ButtonVariantEnum } from '@/enum';
import { useAuth } from '@/providers';

type Scope = 'mine' | 'all';

const SCOPES: { value: Scope; label: string }[] = [
  { value: 'mine', label: 'My modules' },
  { value: 'all', label: 'All modules' },
];

/** The Learning centre: a path for the user's role, every module's guide, and search across all lessons. */
export default function LearnPage() {
  const { user, effectiveRole } = useAuth();
  const role = effectiveRole ?? user?.role;
  const { done } = useLessonProgress(user?.id);
  const [scope, setScope] = useState<Scope>('mine');
  const [query, setQuery] = useState('');

  const completedIn = (slug: string) =>
    findGuide(slug)?.lessons.filter((lesson) => done.has(lessonId(slug, lesson.slug))).length ?? 0;

  const path = role ? ROLE_PATHS[role].map(findGuide).filter((guide) => guide !== undefined) : [];
  const guides = scope === 'mine' ? TRAINING_GUIDES.filter((guide) => isGuideFor(guide.entry, role)) : TRAINING_GUIDES;
  const results = useMemo(() => (query.trim().length >= 2 ? searchLessons(query) : null), [query]);

  const lessons = TRAINING_GUIDES.flatMap((guide) => guide.lessons.map((lesson) => ({ guide, lesson })));
  const videos = lessons.filter(({ guide, lesson }) => hasMedia(lessonVideo(guide.slug, lesson.slug))).length;
  const minutes = lessons.reduce((total, { lesson }) => total + lesson.minutes, 0);
  const pathLessons = path.flatMap((guide) => guide.lessons.map((lesson) => lessonId(guide.slug, lesson.slug)));
  const pathDone = pathLessons.filter((id) => done.has(id)).length;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-line bg-surface-raised p-6 shadow-sm">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand">
            <FaGraduationCap aria-hidden /> Learning centre
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Learn Metis Care in minutes</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Short, step-by-step lessons for every part of the system, with screenshots and screen recordings. Start with
            your path, or search for the task you need to do.
          </p>
          <p className="text-xs text-ink-muted">
            {TRAINING_GUIDES.length} modules · {lessons.length} lessons · about {minutes} min
            {videos > 0 && ` · ${videos} videos`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={openWelcomeTour}>
            <FaPlayCircle aria-hidden /> Replay welcome tour
          </Button>
          <Link
            href="/learn/getting-started"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            Start with the basics
          </Link>
        </div>
      </section>

      <div className="max-w-xl">
        <label htmlFor="learn-search" className="sr-only">
          Search lessons
        </label>
        <div className="relative">
          <FaSearch
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
          />
          <Input
            id="learn-search"
            type="search"
            placeholder="How do I… (e.g. record a payment, plan leave, verify a result)"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {results ? (
        <section aria-label="Search results" className="flex flex-col gap-2">
          <h3 className="text-base font-semibold text-ink">
            {results.length} lesson{results.length === 1 ? '' : 's'} match &ldquo;{query.trim()}&rdquo;
          </h3>
          {results.length === 0 ? (
            <EmptyState message="No lesson matches — try other words, or browse the modules below" icon={FaSearch} />
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface-raised">
              {results.map(({ guide, lesson, excerpt }) => (
                <li key={`${guide.slug}/${lesson.slug}`}>
                  <Link
                    href={`/learn/${guide.slug}#${lesson.slug}`}
                    className="flex flex-col gap-0.5 px-4 py-3 hover:bg-surface"
                  >
                    <span className="text-sm font-medium text-ink">{lesson.title}</span>
                    <span className="text-xs text-ink-muted">
                      {guide.entry.module} · {excerpt}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
          {role && path.length > 0 && (
            <section aria-labelledby="learning-path" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 id="learning-path" className="flex items-center gap-2 text-lg font-semibold text-ink">
                  <FaRoute aria-hidden className="text-brand" /> Your path as a {ROLE_TITLE[role].toLowerCase()}
                </h3>
                <span className="text-sm text-ink-muted">
                  {pathDone} of {pathLessons.length} lessons done
                </span>
              </div>
              <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {path.map((guide, index) => {
                  const completed = completedIn(guide.slug);
                  return (
                    <li key={guide.slug}>
                      <Link
                        href={`/learn/${guide.slug}`}
                        className="flex h-full items-start gap-3 rounded-xl border border-line bg-surface-raised p-4 transition hover:bg-surface"
                      >
                        <span
                          aria-hidden
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                            completed === guide.lessons.length && completed > 0
                              ? 'bg-normal text-white'
                              : 'bg-brand-soft text-brand'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-semibold text-ink">{guide.entry.module}</span>
                          <span className="text-xs text-ink-muted">
                            {completed}/{guide.lessons.length} lessons done
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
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
                <GuideCard key={guide.slug} guide={guide} completed={completedIn(guide.slug)} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
