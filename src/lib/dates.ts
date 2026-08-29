const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_CUTOFF_YEAR = 2022;
const EN_DASH = '–';

export type DateRange = { start: string; end: string | 'Present' };

function parse(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Invalid ISO date: ${iso}`);

  const [, year, month, day] = match;
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid ISO date: ${iso}`);

  // Reject calendar rollover: new Date('2022-02-30') silently becomes 2 March.
  if (
    d.getUTCFullYear() !== Number(year) ||
    d.getUTCMonth() + 1 !== Number(month) ||
    d.getUTCDate() !== Number(day)
  ) {
    throw new Error(`Invalid ISO date: ${iso}`);
  }

  return d;
}

export function formatDate(iso: string, opts: { forceMonth?: boolean } = {}): string {
  const d = parse(iso);
  const year = d.getUTCFullYear();
  if (!opts.forceMonth && year < MONTH_CUTOFF_YEAR) return String(year);
  return `${MONTHS[d.getUTCMonth()]} ${year}`;
}

export function formatRange(
  start: string,
  end: string | 'Present',
  opts: { forceMonth?: boolean } = {},
): string {
  const left = formatDate(start, opts);
  const right = end === 'Present' ? 'Present' : formatDate(end, opts);
  return `${left} ${EN_DASH} ${right}`;
}

function toMs(value: string | 'Present', now: Date): number {
  return value === 'Present' ? now.getTime() : parse(value).getTime();
}

export function yearsBetween(start: string, end: string | 'Present', now = new Date()): number {
  const ms = toMs(end, now) - parse(start).getTime();
  return ms / (365.2425 * 24 * 60 * 60 * 1000);
}

export function totalExperienceYears(ranges: DateRange[], now = new Date()): number {
  const intervals = ranges
    .map((r) => [parse(r.start).getTime(), toMs(r.end, now)] as const)
    .sort((a, b) => a[0] - b[0]);

  const merged: Array<[number, number]> = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const totalMs = merged.reduce((sum, [s, e]) => sum + (e - s), 0);
  return Math.floor(totalMs / (365.2425 * 24 * 60 * 60 * 1000));
}
