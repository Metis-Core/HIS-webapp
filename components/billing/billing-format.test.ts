import { describe, expect, it } from 'vitest';
import { chargeFloor, maxDiscountPercent, minimumForDiscount } from './billing-format';

describe('discount helpers', () => {
  it('derives the max discount from a minimum and treats no minimum as no discount', () => {
    expect(maxDiscountPercent(20000, 15000)).toBe(25);
    expect(maxDiscountPercent(30000, 20000)).toBe(33.3);
    expect(maxDiscountPercent(20000, null)).toBe(0);
  });

  it('rounds a percent-derived minimum up so the discount never exceeds the percent', () => {
    expect(minimumForDiscount(30000, 33.3)).toBe(20010);
    expect(minimumForDiscount(20000, 150)).toBe(0);
  });

  it('floors a charge at its minimum, or its list price when it has none', () => {
    expect(chargeFloor({ listUnitPrice: 10000, minUnitPrice: 7000 })).toBe(7000);
    expect(chargeFloor({ listUnitPrice: 10000, minUnitPrice: null })).toBe(10000);
  });
});
