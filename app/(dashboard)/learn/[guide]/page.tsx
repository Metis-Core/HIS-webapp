'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FaArrowLeft, FaCheckCircle, FaGraduationCap } from 'react-icons/fa';
import { EmptyState } from '@/components';
import LessonCard from '@/components/learn/lesson-card';
import { lessonId, useLessonProgress } from '@/components/learn/lesson-progress';
import { findGuide } from '@/content/training';
import { guideCover, hasMedia } from '@/content/training/media';
import { canOpenRoute } from '@/helpers/route-access';
import { useAuth } from '@/providers';

/** One module's guide: what it is for, every lesson step by step, and common questions. */
export default function GuidePage() {
  const { guide: slug } = useParams<{ guide: string }>();
  const guide = findGuide(slug);
  const { user, effectiveRole } = useAuth();
  const { done, toggle } = useLessonProgress(user?.id);

  if (!guide) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <EmptyState message="That guide doesn't exist" icon={FaGraduationCap} />
      </div>
    );
  }

  const cover = guideCover(guide.slug);
  const minutes = guide.lessons.reduce((total, lesson) => total + lesson.minutes, 0);
  const completed = guide.lessons.filter((lesson) => done.has(lessonId(guide.slug, lesson.slug))).length;
  const canOpen = canOpenRoute(effectiveRole ?? user?.role, guide.entry.href);

  return (
    <div className="flex flex-col gap-6">
      <BackLink />

      <section className="grid gap-6 rounded-2xl border border-line bg-surface-raised p-6 shadow-sm lg:grid-cols-[1fr_minmax(0,26rem)]">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">{guide.entry.module}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">{guide.tagline}</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">{guide.summary}</p>
          <ul className="flex flex-col gap-1.5">
            {guide.highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2 text-sm text-ink">
                <FaCheckCircle aria-hidden className="mt-0.5 shrink-0 text-normal" />
                {highlight}
              </li>
            ))}
          </ul>
          <p className="text-xs text-ink-muted">
            {guide.lessons.length} lessons · about {minutes} min · {completed} of {guide.lessons.length} done
          </p>
          {canOpen && (
            <Link
              href={guide.entry.href}
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-primary-hover"
            >
              Open {guide.entry.module}
            </Link>
          )}
        </div>
        {hasMedia(cover) && (
          <Image
            src={cover}
            alt={`${guide.entry.module} screen`}
            width={1440}
            height={900}
            sizes="(min-width: 1024px) 26rem, 100vw"
            className="h-auto w-full rounded-xl border border-line object-cover object-top"
            priority
          />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Lessons" className="lg:sticky lg:top-0 lg:self-start">
          <ol className="flex flex-col gap-1 rounded-xl border border-line bg-surface-raised p-2">
            {guide.lessons.map((lesson, index) => {
              const isDone = done.has(lessonId(guide.slug, lesson.slug));
              return (
                <li key={lesson.slug}>
                  <a
                    href={`#${lesson.slug}`}
                    className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-muted hover:bg-surface hover:text-ink"
                  >
                    {isDone ? (
                      <FaCheckCircle aria-label="Done" className="mt-0.5 shrink-0 text-normal" />
                    ) : (
                      <span aria-hidden className="w-3.5 shrink-0 text-xs tabular-nums">
                        {index + 1}.
                      </span>
                    )}
                    {lesson.title}
                  </a>
                </li>
              );
            })}
            {guide.faqs.length > 0 && (
              <li>
                <a
                  href="#questions"
                  className="block rounded-lg px-2 py-1.5 text-sm text-ink-muted hover:bg-surface hover:text-ink"
                >
                  Common questions
                </a>
              </li>
            )}
          </ol>
        </nav>

        <div className="flex min-w-0 flex-col gap-5">
          {guide.lessons.map((lesson) => (
            <LessonCard
              key={lesson.slug}
              guide={guide.slug}
              lesson={lesson}
              done={done.has(lessonId(guide.slug, lesson.slug))}
              onToggleDone={() => toggle(lessonId(guide.slug, lesson.slug))}
            />
          ))}

          {guide.faqs.length > 0 && (
            <section id="questions" className="scroll-mt-4 rounded-xl border border-line bg-surface-raised p-5">
              <h3 className="text-lg font-semibold text-ink">Common questions</h3>
              <div className="mt-3 divide-y divide-line">
                {guide.faqs.map((faq) => (
                  <details key={faq.question} className="group py-3">
                    <summary className="cursor-pointer list-none text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
                      <span className="mr-2 inline-block text-ink-muted transition group-open:rotate-90">›</span>
                      {faq.question}
                    </summary>
                    <p className="mt-2 pl-5 text-sm leading-relaxed text-ink-muted">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/learn"
      className="inline-flex w-fit items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover"
    >
      <FaArrowLeft aria-hidden /> Learning centre
    </Link>
  );
}
