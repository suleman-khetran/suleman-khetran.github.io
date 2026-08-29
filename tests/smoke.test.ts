import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';

describe('scaffold', () => {
  it('has an astro config', () => {
    expect(existsSync('astro.config.mjs')).toBe(true);
  });
});
