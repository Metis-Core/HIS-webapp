import { describe, expect, it } from 'vitest';
import { UserRoleEnum } from '@/enum/user.enum';
import { lessonId, pathGuides, pathProgress } from './path-progress';
import { asRole, ROLE_PATHS } from './role-paths';

const nursePath = pathGuides(UserRoleEnum.NURSE);
const allLessons = (guides: typeof nursePath) =>
  guides.flatMap((guide) => guide.lessons.map((lesson) => lessonId(guide.slug, lesson.slug)));

describe('pathGuides', () => {
  it("follows the role's order and is empty until the role is known", () => {
    expect(nursePath.map((guide) => guide.slug)).toEqual(ROLE_PATHS[UserRoleEnum.NURSE]);
    expect(pathGuides(null)).toEqual([]);
  });
});

describe('pathProgress', () => {
  it('starts at the first lesson of the first guide', () => {
    const progress = pathProgress(nursePath, new Set());
    const [first] = nursePath;
    expect(progress.next).toEqual({ guide: first, lesson: first.lessons[0] });
    expect(progress.done).toBe(0);
    expect(progress.total).toBe(allLessons(nursePath).length);
    expect(progress.minutesLeft).toBe(
      nursePath.flatMap((guide) => guide.lessons).reduce((sum, lesson) => sum + lesson.minutes, 0),
    );
    expect(progress.finished).toBe(false);
  });

  it('skips done lessons into the next guide and ignores lessons outside the path', () => {
    const [first, second] = nursePath;
    const done = new Set([
      ...first.lessons.map((lesson) => lessonId(first.slug, lesson.slug)),
      lessonId(second.slug, second.lessons[1].slug),
      lessonId('billing', 'record-payment'),
    ]);
    const progress = pathProgress(nursePath, done);
    expect(progress.next).toEqual({ guide: second, lesson: second.lessons[0] });
    expect(progress.guides[0]).toMatchObject({ done: first.lessons.length, total: first.lessons.length });
    expect(progress.guides[1].done).toBe(1);
    expect(progress.done).toBe(first.lessons.length + 1);
  });

  it('is finished once every lesson on the path is done', () => {
    const progress = pathProgress(nursePath, new Set(allLessons(nursePath)));
    expect(progress.next).toBeUndefined();
    expect(progress.finished).toBe(true);
    expect(progress.minutesLeft).toBe(0);
    expect(pathProgress([], new Set()).finished).toBe(false);
  });
});

describe('asRole', () => {
  it('reads naturally after "as"', () => {
    expect(asRole(UserRoleEnum.NURSE)).toBe('a nurse');
    expect(asRole(UserRoleEnum.ADMIN)).toBe('an administrator');
    expect(asRole(UserRoleEnum.ACCOUNTANT)).toBe('an accountant');
  });
});
