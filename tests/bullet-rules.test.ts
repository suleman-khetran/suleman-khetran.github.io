import { describe, it, expect } from 'vitest';
import {
  bulletHasMetric,
  bulletStartsWithBannedPhrase,
  validateBullet,
} from '../src/lib/bullet-rules';

describe('bulletHasMetric', () => {
  it('accepts a bullet containing a digit', () => {
    expect(bulletHasMetric('Commissioned 6 robotic parking systems.')).toBe(true);
  });

  it('accepts spelled-out small numbers', () => {
    expect(bulletHasMetric('Led a team of eleven engineers.')).toBe(true);
  });

  it('rejects a bullet with no quantity', () => {
    expect(bulletHasMetric('Worked on parking systems.')).toBe(false);
  });
});

describe('bulletStartsWithBannedPhrase', () => {
  it('flags first person plural', () => {
    expect(bulletStartsWithBannedPhrase('We built a SCADA system.')).toBe('We');
  });

  it('flags passive responsibility framing', () => {
    expect(bulletStartsWithBannedPhrase('Responsible for 4 sites.')).toBe('Responsible for');
  });

  it('allows an active verb', () => {
    expect(bulletStartsWithBannedPhrase('Built 4 sites.')).toBe(null);
  });
});

describe('validateBullet', () => {
  it('throws when a bullet lacks a metric and is not marked', () => {
    expect(() => validateBullet('Commissioned parking systems for industrial clients.', {}))
      .toThrow(/metric/i);
  });

  it('does not throw when explicitly marked as needing a metric', () => {
    expect(() => validateBullet('Commissioned parking systems for industrial clients.', { needsMetric: true }))
      .not.toThrow();
  });

  it('throws on a banned opening even when quantified', () => {
    expect(() => validateBullet('We shipped 4 systems.', {})).toThrow(/We/);
  });

  it('enforces the banned opening even when the metric is deferred', () => {
    expect(() => validateBullet('Worked on 6 parking systems.', { needsMetric: true }))
      .toThrow(/Worked on/);
  });
});
