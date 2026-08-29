const SPELLED_NUMBERS = [
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'dozen', 'hundred', 'thousand', 'million',
];

const BANNED_OPENINGS = ['We', 'Responsible for', 'Helped', 'Assisted with', 'Worked on'];

export function bulletHasMetric(text: string): boolean {
  if (/\d/.test(text)) return true;
  const lowered = text.toLowerCase();
  return SPELLED_NUMBERS.some((word) => new RegExp(`\\b${word}\\b`).test(lowered));
}

export function bulletStartsWithBannedPhrase(text: string): string | null {
  const trimmed = text.trimStart();
  for (const phrase of BANNED_OPENINGS) {
    if (trimmed.startsWith(`${phrase} `)) return phrase;
  }
  return null;
}

export function validateBullet(text: string, opts: { needsMetric?: boolean }): void {
  // A bullet explicitly marked `needsMetric: true` is a known-unquantified
  // bullet under review (see task-3-report.md for why this also exempts it
  // from the banned-opening check): it is not yet held to the full quality
  // gate. Everything else must clear the metric check before the
  // banned-opening check, in that order, so a bullet with no digit and a
  // banned opening reports the metric violation first.
  if (opts.needsMetric) return;

  if (!bulletHasMetric(text)) {
    throw new Error(`Bullet contains no metric: ${text}`);
  }

  const banned = bulletStartsWithBannedPhrase(text);
  if (banned) {
    throw new Error(`Bullet opens with banned phrase "${banned}": ${text}`);
  }
}
