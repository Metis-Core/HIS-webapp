import { describe, expect, it } from 'vitest';
import { GUIDE_CATALOGUE, guideForPath } from './catalogue';
import { TRAINING_GUIDES, searchLessons } from './index';

describe('training guides', () => {
  it('has a written guide for every module in the catalogue', () => {
    expect(TRAINING_GUIDES.map((guide) => guide.slug)).toEqual(GUIDE_CATALOGUE.map((entry) => entry.slug));
  });

  it('gives every lesson in a guide its own slug, since slugs name the media files and links', () => {
    for (const guide of TRAINING_GUIDES) {
      const slugs = guide.lessons.map((lesson) => lesson.slug);
      expect(new Set(slugs).size, guide.slug).toBe(slugs.length);
    }
  });

  it('names a demo account for every lesson that captures screens or records a video', () => {
    for (const guide of TRAINING_GUIDES) {
      for (const lesson of guide.lessons) {
        const captures = lesson.video || lesson.steps.some((step) => step.capture?.length);
        if (captures) expect(lesson.captureAs, `${guide.slug}/${lesson.slug}`).toBeDefined();
        if (lesson.captureStart) expect(lesson.captureStart.startsWith('/'), `${guide.slug}/${lesson.slug}`).toBe(true);
      }
    }
  });
});

describe('guideForPath', () => {
  it('finds the guide for a screen and the screens under it', () => {
    expect(guideForPath('/lab')?.slug).toBe('lab');
    expect(guideForPath('/patients/0f1c2d/visits')?.slug).toBe('patients');
    expect(guideForPath('/messages')?.slug).toBe('notifications');
  });

  it('matches whole path segments only', () => {
    expect(guideForPath('/laboratory')).toBeUndefined();
    expect(guideForPath('/')).toBeUndefined();
  });
});

describe('searchLessons', () => {
  it('needs every word of the query and lists title matches first', () => {
    const results = searchLessons('verify result');
    expect(results.length).toBeGreaterThan(0);
    const titleHits = results.map(
      ({ lesson }) => ['verify', 'result'].filter((word) => lesson.title.toLowerCase().includes(word)).length,
    );
    expect(titleHits).toEqual([...titleHits].sort((a, b) => b - a));
    expect(searchLessons('verify zzqx')).toEqual([]);
    expect(searchLessons('   ')).toEqual([]);
  });
});
