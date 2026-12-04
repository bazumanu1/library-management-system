import { describe, expect, it } from '@jest/globals';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const due = new Date('2026-12-10T00:00:00.000Z');

  it('returns zero for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-12-10T23:59:59.000Z'), 20)).toBe(0);
  });

  it('returns zero for an early return', () => {
    expect(calculateFine(due, new Date('2026-12-08T00:00:00.000Z'), 20)).toBe(0);
  });

  it('calculates the expected fine for a late return', () => {
    expect(calculateFine(due, new Date('2026-12-13T00:00:00.000Z'), 20)).toBe(60);
  });

  it('calculates multiple overdue days', () => {
    expect(calculateFine(due, new Date('2026-12-17T00:00:00.000Z'), 15)).toBe(105);
  });

  it('rejects invalid dates and negative rates', () => {
    expect(() => calculateFine(new Date('invalid'), new Date(), 20)).toThrow(RangeError);
    expect(() => calculateFine(due, new Date(), -1)).toThrow(RangeError);
  });
});
