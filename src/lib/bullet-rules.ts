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
  // The banned-opening rule is unconditional: it applies even to a bullet
  // marked `needsMetric: true`, since that flag only means "the number is
  // not filled in yet," not "this sentence is exempt from being well-formed."
  const banned = bulletStartsWithBannedPhrase(text);
  if (banned) {
    throw new Error(`Bullet opens with banned phrase "${banned}": ${text}`);
  }
  if (!opts.needsMetric && !bulletHasMetric(text)) {
    throw new Error(`Bullet contains no metric: ${text}`);
  }
}
