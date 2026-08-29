import { describe, it, expect } from 'vitest';
import { serializeMarkdown } from '../src/lib/serialize-markdown';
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
    links: [{ label: 'GitHub', url: 'https://github.com/suleman-khetran' }],
  },
  researchRoles: [],
  roles: [
    {
      company: 'Parkolay',
      location: 'Istanbul, Türkiye',
      titles: [
        {
          name: 'Electrical Automation Engineer',
          start: '2022-03-27',
          end: 'Present',
          bullets: [{ text: 'Commissioned 6 robotic parking systems.', needsMetric: false }],
        },
      ],
    },
  ],
  education: [
    { institution: 'Bahria University', degree: 'BE Electrical Engineering', start: '2011-09-01', end: '2016-06-30' },
  ],
  publications: [],
  skills: [{ group: 'Controllers', items: ['TIA Portal'] }],
};

describe('serializeMarkdown', () => {
  it('renders the name as an H1', () => {
    expect(serializeMarkdown(model)).toMatch(/^# Muhammad Suleman Khetran$/m);
  });

  it('renders the contact line without a raw URL scheme', () => {
    const out = serializeMarkdown(model);
    expect(out).toContain('[GitHub](https://github.com/suleman-khetran)');
  });

  it('renders each title with a formatted date range', () => {
    expect(serializeMarkdown(model)).toContain('March 2022 – Present');
  });

  it('renders bullets with a hyphen marker and no sub-bullets', () => {
    const out = serializeMarkdown(model);
    expect(out).toContain('- Commissioned 6 robotic parking systems.');
    expect(out).not.toMatch(/^\s{2,}-/m);
  });

  it('includes standard ATS section headings', () => {
    const out = serializeMarkdown(model);
    for (const heading of ['## Experience', '## Education', '## Technologies']) {
      expect(out).toContain(heading);
    }
  });
});
