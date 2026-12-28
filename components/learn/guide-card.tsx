import Image from 'next/image';
import Link from 'next/link';
import { FaBookOpen } from 'react-icons/fa';
import type { TrainingGuideWithEntry } from '@/content/training';
import { guideCover, hasMedia } from '@/content/training/media';

interface GuideCardProps {
  guide: TrainingGuideWithEntry;
  /** Lessons this user has marked done in the guide. */
  completed: number;
}

/** A module's guide in the Learning centre: cover, promise, length and progress. */
export default function GuideCard({ guide, completed }: GuideCardProps) {
  const cover = guideCover(guide.slug);
  const lessons = guide.lessons.length;
  const minutes = guide.lessons.reduce((total, lesson) => total + lesson.minutes, 0);
  const progress = lessons ? Math.round((completed / lessons) * 100) : 0;

  return (
    <Link
      href={`/learn/${guide.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-raised shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {hasMedia(cover) ? (
        <Image
          src={cover}
          alt=""
          width={1440}
          height={900}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
          className="h-36 w-full border-b border-line object-cover object-top"
        />
      ) : (
        <span className="flex h-36 items-center justify-center border-b border-line bg-brand-soft text-brand">
          <FaBookOpen aria-hidden className="h-8 w-8" />
        </span>
      )}
      <span className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-base font-semibold text-ink group-hover:text-brand">{guide.entry.module}</span>
        <span className="text-sm text-ink-muted">{guide.tagline}</span>
        <span className="mt-auto pt-2 text-xs text-ink-muted">
          {lessons} lesson{lessons === 1 ? '' : 's'} · about {minutes} min
          {completed > 0 && ` · ${completed} done`}
        </span>
        <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-line">
          <span className="block h-full rounded-full bg-normal" style={{ width: `${progress}%` }} />
        </span>
      </span>
    </Link>
  );
}
