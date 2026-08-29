import { describe, it, expect } from 'vitest';
import { buildPersonGraph } from '../src/lib/schema-org';
import type { ResumeModel } from '../src/lib/resume';

const model: ResumeModel = {
  profile: {
    name: 'Muhammad Suleman Khetran',
    headline: 'Automation & Controls Engineer',
    summary: 'Eight years in industrial automation.',
    email: 'suleman.0101@gmail.com',
    city: 'Istanbul',
    country: 'Türkiye',
    workAuthorization: 'Authorized to work in Türkiye.',
    links: [{ label: 'ORCID', url: 'https://orcid.org/0000-0002-5983-3555' }],
  },
  researchRoles: [],
  roles: [{ company: 'Parkolay', location: 'Istanbul, Türkiye', titles: [
    { name: 'Electrical Automation Engineer', start: '2022-03-27', end: 'Present', bullets: [] },
  ] }],
  education: [{ institution: 'Bahria University', degree: 'BE Electrical Engineering', start: '2011-09-01', end: '2016-06-30' }],
  publications: [{ title: 'Fault Detection', venue: 'ICOMNAS', isbn: '978-605-71156-0-7', date: 'December 2021', url: 'https://example.org/p' }],
  skills: [{ group: 'Protocols', items: ['OPC UA', 'PROFINET'] }],
};

describe('buildPersonGraph', () => {
  const graph = buildPersonGraph(model, 'https://suleman-khetran.github.io/') as any;
  const person = graph['@graph'].find((n: any) => n['@type'] === 'Person');

  it('emits a Person node with the job title', () => {
    expect(person.jobTitle).toBe('Automation & Controls Engineer');
  });

  it('lists the current employer under worksFor', () => {
    expect(person.worksFor.name).toBe('Parkolay');
  });

  it('flattens skills into knowsAbout', () => {
    expect(person.knowsAbout).toContain('OPC UA');
    expect(person.knowsAbout).toContain('PROFINET');
  });

  it('exposes external profiles under sameAs', () => {
    expect(person.sameAs).toContain('https://orcid.org/0000-0002-5983-3555');
  });

  it('emits a ScholarlyArticle per publication with its ISBN', () => {
    const article = graph['@graph'].find((n: any) => n['@type'] === 'ScholarlyArticle');
    expect(article.isbn).toBe('978-605-71156-0-7');
  });

  it('never emits a street address', () => {
    expect(JSON.stringify(graph)).not.toContain('streetAddress');
  });
});
