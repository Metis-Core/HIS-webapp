'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaArrowRight, FaCheckCircle, FaGraduationCap } from 'react-icons/fa';
import { EmptyState } from '@/components';
import { findGuide } from '@/content/training';
import { guideCover, hasMedia } from '@/content/training/media';
import { canOpenRoute } from '@/helpers/route-access';
import LessonCard from './lesson-card';
import { lessonId, lessonsDone } from './path-progress';
import { useLearnPath } from './use-learn-path';

/** One module's guide: what it is for, every lesson step by step, common questions and what comes next. */
export default function GuideView({ slug }: { slug: string }) {
  const router = useRouter();
  const guide = findGuide(slug);
  const { role, done, toggle, progress } = useLearnPath();

  if (!guide) {
    return (
      <EmptyState
        message="That guide doesn't exist"
        icon={FaGraduationCap}
        actionLabel="See all guides"
        onAction={() => router.push('/learn')}
      />
    );
  }

  const cover = guideCover(guide.slug);
  const minutes = guide.lessons.reduce((total, lesson) => total + lesson.minutes, 0);
  const completed = lessonsDone(guide, done);
  const canOpen = canOpenRoute(role, guide.entry.href);
  const place = progress.guides.findIndex((row) => row.guide.slug === guide.slug);
  const upNext = place >= 0 ? progress.guides[place + 1]?.guide : undefined;

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-6 rounded-2xl border border-line bg-surface-raised p-6 shadow-sm xl:grid-cols-[1fr_minmax(0,24rem)]">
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
            sizes="(min-width: 1280px) 24rem, 100vw"
            className="h-auto w-full rounded-xl border border-line object-cover object-top"
            priority
          />
        )}
      </section>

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
        <section id="questions" className="scroll-mt-24 rounded-xl border border-line bg-surface-raised p-5">
          <h3 className="text-lg font-semibold text-ink">Common questions</h3>
          <div className="mt-3 divide-y divide-line">
            {guide.faqs.map((faq) => (
              <details key={faq.question} className="group py-3">
                <summary className="cursor-pointer list-none rounded-sm text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
                  <span aria-hidden className="mr-2 inline-block text-ink-muted transition group-open:rotate-90">
                    ›
                  </span>
                  {faq.question}
                </summary>
                <p className="mt-2 pl-5 text-sm leading-relaxed text-ink-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {upNext && (
        <Link
          href={`/learn/${upNext.slug}`}
          className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-raised p-5 transition hover:bg-surface"
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Next on your path</span>
            <span className="text-base font-semibold text-ink">{upNext.entry.module}</span>
            <span className="text-sm text-ink-muted">{upNext.tagline}</span>
          </span>
          <FaArrowRight aria-hidden className="shrink-0 text-brand" />
        </Link>
      )}
    </div>
  );
}
