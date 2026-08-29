import { describe, it, expect } from 'vitest';
import { formatDate, formatRange, totalExperienceYears } from '../src/lib/dates';

describe('formatDate', () => {
  it('includes the month for recent dates', () => {
    expect(formatDate('2022-03-27')).toBe('March 2022');
  });

  it('omits the month for dates before 2022', () => {
    expect(formatDate('2016-06-22')).toBe('2016');
  });

  it('honours forceMonth', () => {
    expect(formatDate('2016-06-22', { forceMonth: true })).toBe('June 2016');
  });
});

describe('formatRange', () => {
  it('forces months when asked, for promotion boundaries', () => {
    expect(formatRange('2021-02-16', '2022-03-27', { forceMonth: true })).toBe('February 2021 – March 2022');
  });

  it('drops the month for old dates by default', () => {
    expect(formatRange('2016-06-22', '2018-07-18')).toBe('2016 – 2018');
  });

  it('renders an open range as Present', () => {
    expect(formatRange('2022-03-27', 'Present')).toBe('March 2022 – Present');
  });
});

describe('totalExperienceYears', () => {
  it('sums non-overlapping ranges and rounds down', () => {
    const now = new Date('2026-08-30');
    const years = totalExperienceYears(
      [
        { start: '2016-06-22', end: '2018-07-18' },
        { start: '2021-02-16', end: 'Present' },
      ],
      now,
    );
    expect(years).toBe(7);
  });

  it('does not double count overlapping ranges', () => {
    const now = new Date('2026-08-30');
    const years = totalExperienceYears(
      [
        { start: '2021-02-16', end: 'Present' },
        { start: '2022-03-27', end: 'Present' },
      ],
      now,
    );
    expect(years).toBe(5);
  });
});

describe('date validation', () => {
  it('rejects a day that does not exist in the month', () => {
    expect(() => formatDate('2022-02-30')).toThrow(/Invalid ISO date: 2022-02-30/);
  });

  it('rejects an out-of-range month', () => {
    expect(() => formatDate('2022-13-01')).toThrow(/Invalid ISO date/);
  });

  it('rejects a malformed string', () => {
    expect(() => formatDate('not-a-date')).toThrow(/Invalid ISO date/);
  });

  it('accepts a real leap day', () => {
    expect(formatDate('2024-02-29')).toBe('February 2024');
  });
});
