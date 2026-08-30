import type { ResumeModel } from './resume';

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

/**
 * Parses a human-readable "Month YYYY" publication date (as authored in
 * content/publications.yaml) into an ISO 8601 "YYYY-MM" string, which is
 * what schema.org's datePublished requires. Returns undefined — never an
 * invalid value — when the input cannot be parsed, so callers can omit
 * the key rather than emit something Google's structured-data parser
 * would reject.
 */
export function toIsoYearMonth(input: string): string | undefined {
  const match = /^([A-Za-z]+)\s+(\d{4})$/.exec(input.trim());
  if (!match) return undefined;
  const monthIndex = MONTHS.indexOf(match[1].toLowerCase());
  if (monthIndex === -1) return undefined;
  const month = String(monthIndex + 1).padStart(2, '0');
  return `${match[2]}-${month}`;
}

export function buildPersonGraph(model: ResumeModel, siteUrl: string): object {
  const { profile } = model;
  const personId = `${siteUrl}#person`;
  const current = model.roles[0];

  const person: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId,
    name: profile.name,
    jobTitle: profile.headline,
    description: profile.summary,
    email: `mailto:${profile.email}`,
    url: siteUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.city,
      addressCountry: profile.country,
    },
    sameAs: profile.links.map((link) => link.url),
    knowsAbout: model.skills.flatMap((group) => group.items),
    alumniOf: model.education.map((entry) => ({
      '@type': 'CollegeOrUniversity',
      name: entry.institution,
    })),
    hasCredential: model.education.map((entry) => ({
      '@type': 'EducationalOccupationalCredential',
      name: entry.degree,
      educationalLevel: entry.degree.startsWith('MSc') ? 'Master' : 'Bachelor',
      recognizedBy: { '@type': 'CollegeOrUniversity', name: entry.institution },
    })),
  };

  if (current) {
    person.worksFor = { '@type': 'Organization', name: current.company };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'ProfilePage',
        '@id': `${siteUrl}#profilepage`,
        mainEntity: { '@id': personId },
        name: `${profile.name} — ${profile.headline}`,
      },
      ...model.publications.map((pub) => {
        const isoDate = toIsoYearMonth(pub.date);
        return {
          '@type': 'ScholarlyArticle',
          headline: pub.title,
          isbn: pub.isbn,
          ...(isoDate ? { datePublished: isoDate } : {}),
          url: pub.url,
          publisher: { '@type': 'Organization', name: pub.venue },
          author: { '@id': personId },
        };
      }),
    ],
  };
}
