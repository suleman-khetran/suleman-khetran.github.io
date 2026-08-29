import type { ResumeModel } from './resume';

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
      ...model.publications.map((pub) => ({
        '@type': 'ScholarlyArticle',
        headline: pub.title,
        isbn: pub.isbn,
        datePublished: pub.date,
        url: pub.url,
        publisher: { '@type': 'Organization', name: pub.venue },
        author: { '@id': personId },
      })),
    ],
  };
}
