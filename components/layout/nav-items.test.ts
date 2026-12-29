import { describe, expect, it } from 'vitest';
import { pageTitle } from './nav-items';

describe('pageTitle', () => {
  it('uses the sidebar label for a module and its sub-pages', () => {
    expect(pageTitle('/maternity')).toBe('Mother & child');
    expect(pageTitle('/orders/123')).toBe('Imaging & procedures');
    expect(pageTitle('/queue/visit-1')).toBe('Queue');
  });

  it('keeps a plain title for pages that are not in the sidebar', () => {
    expect(pageTitle('/settings')).toBe('Settings');
    expect(pageTitle('/notifications')).toBe('Notifications');
  });
});
