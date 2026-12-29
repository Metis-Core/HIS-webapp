import { describe, expect, it } from 'vitest';
import { backToWorkHref } from './back-to-work';

const origin = 'https://care.example.org';

describe('backToWorkHref', () => {
  it('returns to the work page remembered in this tab, with its page and filters', () => {
    expect(backToWorkHref({ remembered: '/patients?page=3#list', referrer: `${origin}/billing`, origin })).toBe(
      '/patients?page=3#list',
    );
  });

  it('falls back to a referring page in the app, but never the Learning centre or sign-in', () => {
    expect(backToWorkHref({ remembered: null, referrer: `${origin}/lab?tab=pending`, origin })).toBe(
      '/lab?tab=pending',
    );
    expect(backToWorkHref({ remembered: '/learn/lab', referrer: `${origin}/learn`, origin })).toBe('/dashboard');
    expect(backToWorkHref({ remembered: '/auth/new-password', referrer: `${origin}/auth`, origin })).toBe('/dashboard');
    expect(backToWorkHref({ remembered: '/learning-plans', referrer: '', origin })).toBe('/learning-plans');
  });

  it('ignores other sites', () => {
    for (const remembered of ['//evil.example.com/x', 'https://evil.example.com/patients', 'javascript:alert(1)']) {
      expect(backToWorkHref({ remembered, referrer: 'https://search.example.com/?q=metis', origin })).toBe(
        '/dashboard',
      );
    }
  });
});
