'use client';

import { useState } from 'react';
import Image from 'next/image';
import { FaCheckCircle, FaClock, FaLightbulb } from 'react-icons/fa';
import { Button, Pill } from '@/components';
import { hasMedia, lessonPoster, lessonVideo, stepShot } from '@/content/training/media';
import type { TrainingLesson } from '@/content/training/types';
import { ButtonVariantEnum } from '@/enum';
import Lightbox from './lightbox';
import RichText from './rich-text';
import { ROLE_TITLE } from './role-paths';

interface LessonCardProps {
  guide: string;
  lesson: TrainingLesson;
  done: boolean;
  onToggleDone: () => void;
}

/** One lesson: its goal, the recording when there is one, numbered steps with screenshots, and tips. */
export default function LessonCard({ guide, lesson, done, onToggleDone }: LessonCardProps) {
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const video = lessonVideo(guide, lesson.slug);
  const poster = lessonPoster(guide, lesson.slug);

  return (
    <section id={lesson.slug} className="scroll-mt-24 rounded-xl border border-line bg-surface-raised p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-2xl flex-col gap-1.5">
          <h3 className="text-lg font-semibold text-ink">{lesson.title}</h3>
          <p className="text-sm text-ink-muted">
            <RichText text={lesson.goal} />
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <FaClock aria-hidden /> {lesson.minutes} min
            </span>
            {lesson.roles.map((role) => (
              <Pill key={role}>{ROLE_TITLE[role]}</Pill>
            ))}
          </div>
        </div>
        <Button
          type="button"
          variant={done ? ButtonVariantEnum.SECONDARY : ButtonVariantEnum.PRIMARY}
          aria-pressed={done}
          onClick={onToggleDone}
        >
          {done ? (
            <>
              <FaCheckCircle aria-hidden className="text-normal" /> Done
            </>
          ) : (
            'Mark as done'
          )}
        </Button>
      </header>

      {hasMedia(video) && (
        <video
          controls
          preload="metadata"
          poster={hasMedia(poster) ? poster : undefined}
          className="mt-4 w-full rounded-lg border border-line bg-black"
        >
          <source src={video} type="video/mp4" />
          Your browser can&apos;t play this recording.
        </video>
      )}

      <ol className="mt-5 flex flex-col gap-5">
        {lesson.steps.map((step, index) => {
          const shot = stepShot(guide, lesson.slug, index);
          const alt = `Step ${index + 1}: ${step.title}`;
          return (
            <li key={step.title} className="grid gap-3 sm:grid-cols-[2.25rem_1fr]">
              <span
                aria-hidden
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand"
              >
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-2">
                <h4 className="text-sm font-semibold text-ink">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h4>
                <p className="text-sm leading-relaxed text-ink-muted">
                  <RichText text={step.detail} />
                </p>
                {step.shot && hasMedia(shot) && (
                  <button
                    type="button"
                    onClick={() => setZoom({ src: shot, alt })}
                    className="group block max-w-3xl overflow-hidden rounded-lg border border-line text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <Image
                      src={shot}
                      alt={alt}
                      width={1440}
                      height={900}
                      sizes="(min-width: 1024px) 768px, 100vw"
                      className="h-auto w-full transition group-hover:opacity-90"
                    />
                    <span className="sr-only">Enlarge the screenshot</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {lesson.tips && lesson.tips.length > 0 && (
        <aside className="mt-5 rounded-lg border border-info/30 bg-info-soft px-4 py-3 text-sm text-ink">
          <p className="flex items-center gap-2 font-semibold">
            <FaLightbulb aria-hidden className="text-info" /> Tips
          </p>
          <ul className="mt-1 list-disc pl-5">
            {lesson.tips.map((tip) => (
              <li key={tip}>
                <RichText text={tip} />
              </li>
            ))}
          </ul>
        </aside>
      )}

      <Lightbox src={zoom?.src ?? null} alt={zoom?.alt ?? ''} onClose={() => setZoom(null)} />
    </section>
  );
}
