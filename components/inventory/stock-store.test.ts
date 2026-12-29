import { describe, expect, it } from 'vitest';
import { defaultMovementStore } from './stock-store';

const stores = [{ id: 'central-store' }, { id: 'main-pharmacy' }];

describe('defaultMovementStore', () => {
  it('starts on the preferred store when it is active', () => {
    expect(defaultMovementStore(stores, 'main-pharmacy')).toBe('main-pharmacy');
  });

  it('never falls back to the first store when there is a choice to make', () => {
    expect(defaultMovementStore(stores, undefined)).toBe('');
    expect(defaultMovementStore(stores, 'closed-store')).toBe('');
  });

  it('uses the only active store when there is just one', () => {
    expect(defaultMovementStore([{ id: 'lab-store' }], null)).toBe('lab-store');
    expect(defaultMovementStore([], 'main-pharmacy')).toBe('');
  });
});
