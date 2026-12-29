'use client';

import { useId } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaCheckCircle, FaHome, FaQuestionCircle } from 'react-icons/fa';
import { findGuide, TRAINING_GUIDES } from '@/content/training';
import { lessonId, lessonsDone } from './path-progress';
import { ROLE_TITLE } from './role-paths';
import { useLearnPath } from './use-learn-path';

const HEADING = 'text-xs font-semibold uppercase tracking-wide text-ink-muted';
const ITEM = 'flex gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors';
const tone = (active: boolean) =>
  active ? 'bg-brand-soft font-medium text-brand' : 'text-ink-muted hover:bg-surface hover:text-ink';

const DoneCount = ({ done, total }: { done: number; total: number }) => (
  <span className="shrink-0 text-xs tabular-nums text-ink-muted">
    {done}/{total}
    <span className="sr-only"> lessons done</span>
  </span>
);

/** The open guide's lessons, the role's path and every module; shown beside the page, or in the menu on a phone. */
export default function LearnNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const id = useId();
  const { role, done, progress } = useLearnPath();
  const onHome = pathname === '/learn';
  const current = pathname.startsWith('/learn/') ? findGuide(pathname.split('/')[2]) : undefined;

  return (
    <nav aria-label="Learning centre" className="flex flex-col gap-6 px-3 py-4">
      <Link
        href="/learn"
        onClick={onNavigate}
        aria-current={onHome ? 'page' : undefined}
        className={`${ITEM} items-center ${tone(onHome)}`}
      >
        <FaHome aria-hidden className="h-3.5 w-3.5 shrink-0" /> Home
      </Link>

      {current && (
        <section aria-labelledby={`${id}-guide`} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 px-3">
            <h2 id={`${id}-guide`} className={HEADING}>
              {current.entry.module}
            </h2>
            <span className="text-xs text-ink-muted">
              {lessonsDone(current, done)} of {current.lessons.length} done
            </span>
          </div>
          <ol className="flex flex-col gap-0.5">
            {current.lessons.map((lesson, index) => {
              const finished = done.has(lessonId(current.slug, lesson.slug));
              return (
                <li key={lesson.slug}>
                  <a href={`#${lesson.slug}`} onClick={onNavigate} className={`${ITEM} items-start ${tone(false)}`}>
                    {finished ? (
                      <FaCheckCircle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-normal" />
                    ) : (
                      <span aria-hidden className="w-3.5 shrink-0 text-xs tabular-nums">
                        {index + 1}.
                      </span>
                    )}
                    <span>
                      {lesson.title}
                      {finished && <span className="sr-only"> (done)</span>}
                    </span>
                  </a>
                </li>
              );
            })}
            {current.faqs.length > 0 && (
              <li>
                <a href="#questions" onClick={onNavigate} className={`${ITEM} items-start ${tone(false)}`}>
                  <FaQuestionCircle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Common questions
                </a>
              </li>
            )}
          </ol>
        </section>
      )}

      {role && progress.guides.length > 0 && (
        <section aria-labelledby={`${id}-path`} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 px-3">
            <h2 id={`${id}-path`} className={HEADING}>
              Your path
            </h2>
            <span className="text-xs text-ink-muted">
              {progress.done} of {progress.total} done
            </span>
          </div>
          <p className="px-3 pb-1 text-xs text-ink-muted">As a {ROLE_TITLE[role].toLowerCase()}, in this order</p>
          <ol className="flex flex-col gap-0.5">
            {progress.guides.map(({ guide, done: count, total }, index) => {
              const active = guide.slug === current?.slug;
              const complete = total > 0 && count === total;
              return (
                <li key={guide.slug}>
                  <Link
                    href={`/learn/${guide.slug}`}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`${ITEM} items-center ${tone(active)}`}
                  >
                    {complete ? (
                      <FaCheckCircle aria-hidden className="h-4 w-4 shrink-0 text-normal" />
                    ) : (
                      <span
                        aria-hidden
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-surface-raised text-xs font-semibold text-ink-muted ring-1 ring-line"
                      >
                        {index + 1}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate">{guide.entry.module}</span>
                    <DoneCount done={count} total={total} />
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section aria-labelledby={`${id}-all`} className="flex flex-col gap-1">
        <h2 id={`${id}-all`} className={`${HEADING} px-3`}>
          All modules
        </h2>
        <ul className="flex flex-col gap-0.5">
          {TRAINING_GUIDES.map((guide) => {
            const active = guide.slug === current?.slug;
            const count = lessonsDone(guide, done);
            return (
              <li key={guide.slug}>
                <Link
                  href={`/learn/${guide.slug}`}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={`${ITEM} items-center ${tone(active)}`}
                >
                  <span className="min-w-0 flex-1 truncate">{guide.entry.module}</span>
                  {count > 0 && <DoneCount done={count} total={guide.lessons.length} />}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </nav>
  );
}
