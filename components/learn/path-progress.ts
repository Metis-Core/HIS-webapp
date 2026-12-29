import { findGuide, type TrainingGuideWithEntry } from '@/content/training';
import type { TrainingLesson } from '@/content/training/types';
import type { UserRoleEnum } from '@/enum/user.enum';
import { ROLE_PATHS } from './role-paths';

export const lessonId = (guide: string, lesson: string) => `${guide}/${lesson}`;

/** Opens a lesson at its place in the guide. */
export const lessonHref = (guide: string, lesson: string) => `/learn/${guide}#${lesson}`;

export interface GuideProgress {
  guide: TrainingGuideWithEntry;
  done: number;
  total: number;
}

export interface NextLesson {
  guide: TrainingGuideWithEntry;
  lesson: TrainingLesson;
}

export interface PathProgress {
  guides: GuideProgress[];
  done: number;
  total: number;
  minutesLeft: number;
  /** The first lesson, in path order, not marked done yet. */
  next: NextLesson | undefined;
  finished: boolean;
}

/** The guides a role learns, in order; empty until the role is known. */
export const pathGuides = (role: UserRoleEnum | null | undefined): TrainingGuideWithEntry[] =>
  role ? ROLE_PATHS[role].flatMap((slug) => findGuide(slug) ?? []) : [];

const isDone = (guide: TrainingGuideWithEntry, lesson: TrainingLesson, done: ReadonlySet<string>) =>
  done.has(lessonId(guide.slug, lesson.slug));

export const lessonsDone = (guide: TrainingGuideWithEntry, done: ReadonlySet<string>) =>
  guide.lessons.filter((lesson) => isDone(guide, lesson, done)).length;

export function nextLesson(
  guides: readonly TrainingGuideWithEntry[],
  done: ReadonlySet<string>,
): NextLesson | undefined {
  for (const guide of guides) {
    const lesson = guide.lessons.find((item) => !isDone(guide, item, done));
    if (lesson) return { guide, lesson };
  }
  return undefined;
}

/** Lessons done along a path, guide by guide, and the lesson to do next. Lessons outside the path don't count. */
export function pathProgress(guides: readonly TrainingGuideWithEntry[], done: ReadonlySet<string>): PathProgress {
  const rows = guides.map((guide) => ({ guide, done: lessonsDone(guide, done), total: guide.lessons.length }));
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const minutesLeft = guides.reduce(
    (sum, guide) =>
      sum + guide.lessons.reduce((left, lesson) => left + (isDone(guide, lesson, done) ? 0 : lesson.minutes), 0),
    0,
  );
  const next = nextLesson(guides, done);
  return {
    guides: rows,
    done: rows.reduce((sum, row) => sum + row.done, 0),
    total,
    minutesLeft,
    next,
    finished: total > 0 && !next,
  };
}
