import { GUIDE_CATALOGUE, type GuideEntry } from './catalogue';
import billing from './guides/billing';
import consultations from './guides/consultations';
import gettingStarted from './guides/getting-started';
import inventory from './guides/inventory';
import lab from './guides/lab';
import management from './guides/management';
import maternity from './guides/maternity';
import notifications from './guides/notifications';
import orders from './guides/orders';
import patients from './guides/patients';
import pharmacy from './guides/pharmacy';
import queue from './guides/queue';
import services from './guides/services';
import triage from './guides/triage';
import users from './guides/users';
import type { TrainingGuide, TrainingLesson } from './types';

const WRITTEN: readonly TrainingGuide[] = [
  gettingStarted,
  notifications,
  patients,
  queue,
  triage,
  consultations,
  maternity,
  lab,
  orders,
  pharmacy,
  inventory,
  billing,
  services,
  management,
  users,
];

export interface TrainingGuideWithEntry extends TrainingGuide {
  entry: GuideEntry;
}

const bySlug = new Map(WRITTEN.map((guide) => [guide.slug, guide]));

/** Every written guide, in catalogue order, with its module name, route and roles. */
export const TRAINING_GUIDES: readonly TrainingGuideWithEntry[] = GUIDE_CATALOGUE.flatMap((entry) => {
  const guide = bySlug.get(entry.slug);
  return guide ? [{ ...guide, entry }] : [];
});

export const findGuide = (slug: string) => TRAINING_GUIDES.find((guide) => guide.slug === slug);

export interface LessonMatch {
  guide: TrainingGuideWithEntry;
  lesson: TrainingLesson;
  excerpt: string;
}

const plain = (text: string) => text.replace(/\*\*/g, '');

/** Lessons mentioning every word of the query in their title, goal, steps or tips; title matches first. */
export function searchLessons(query: string, limit = 20): LessonMatch[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return TRAINING_GUIDES.flatMap((guide) =>
    guide.lessons.flatMap((lesson) => {
      const title = lesson.title.toLowerCase();
      const body = plain(
        [
          guide.entry.module,
          lesson.goal,
          ...lesson.steps.flatMap((step) => [step.title, step.detail]),
          ...(lesson.tips ?? []),
        ]
          .join(' ')
          .toLowerCase(),
      );
      if (!words.every((word) => title.includes(word) || body.includes(word))) return [];
      const score = words.filter((word) => title.includes(word)).length;
      return [{ guide, lesson, excerpt: plain(lesson.goal), score }];
    }),
  )
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ guide, lesson, excerpt }) => ({ guide, lesson, excerpt }));
}
