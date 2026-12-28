import { describe, expect, it } from 'vitest';
import { formatFee, formatUGX } from './format';

describe('money formatting', () => {
  it('shows a zero fee as Free and any other fee in UGX', () => {
    expect(formatFee(0)).toBe('Free');
    expect(formatFee(30000)).toBe('UGX 30,000');
  });

  it('accepts amounts the API sends as strings', () => {
    expect(formatUGX('1500000')).toBe('UGX 1,500,000');
  });
});
