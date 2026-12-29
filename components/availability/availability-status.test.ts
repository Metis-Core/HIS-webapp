import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AvailabilityStatusEnum } from '@/enum';
import { describeAvailability } from './availability-status';

describe('describeAvailability', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 29, 9, 30));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("words a colleague's status for them rather than for the person reading it", () => {
    const twoPm = new Date(2026, 11, 29, 14, 0).toISOString();

    expect(describeAvailability(AvailabilityStatusEnum.AVAILABLE, null, 'Okello')).toBe(
      'Okello is available. New patients can be assigned to them.',
    );
    expect(describeAvailability(AvailabilityStatusEnum.BUSY, twoPm, 'Okello')).toBe(
      "Okello is busy until 14:00. They'll be available again automatically.",
    );
    expect(describeAvailability(AvailabilityStatusEnum.ON_LEAVE, null, 'Okello')).toBe(
      'Okello is on leave until marked available.',
    );
  });
});
