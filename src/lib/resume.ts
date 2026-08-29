import { getCollection } from 'astro:content';
import type { DateRange } from './dates';

export type ResumeBullet = { text: string; needsMetric: boolean };

export type ResumeTitle = {
  name: string;
  start: string;
  end: string | 'Present';
  bullets: ResumeBullet[];
};

export type ResumeRole = {
  company: string;
  location: string;
  url?: string;
  titles: ResumeTitle[];
};

export type ResumeEducation = {
  institution: string;
  degree: string;
  start: string;
  end: string | 'Present';
  thesis?: string;
  note?: string;
};

export type ResumePublication = {
  title: string;
  venue: string;
  isbn: string;
  date: string;
  url: string;
};

export type ResumeProfile = {
  name: string;
  headline: string;
  summary: string;
  email: string;
  city: string;
  country: string;
  workAuthorization: string;
  links: Array<{ label: string; url: string }>;
};

export type ResumeModel = {
  profile: ResumeProfile;
  roles: ResumeRole[];
  researchRoles: ResumeRole[];
  education: ResumeEducation[];
  publications: ResumePublication[];
  skills: Array<{ group: string; items: string[] }>;
};

export async function buildResumeModel(): Promise<ResumeModel> {
  const [profileEntries, roleEntries, educationEntries, publicationEntries, skillEntries] =
    await Promise.all([
      getCollection('profile'),
      getCollection('roles'),
      getCollection('education'),
      getCollection('publications'),
      getCollection('skills'),
    ]);

  const profile = profileEntries[0]?.data;
  if (!profile) throw new Error('content/profile.yaml is empty');

  const toRole = (entry: (typeof roleEntries)[number]): ResumeRole => ({
    company: entry.data.company,
    location: entry.data.location,
    url: entry.data.url,
    titles: [...entry.data.titles].sort((a, b) => b.start.localeCompare(a.start)),
  });

  const sorted = [...roleEntries].sort((a, b) => a.data.order - b.data.order);
  const roles = sorted.filter((e) => e.data.kind === 'employment').map(toRole);
  const researchRoles = sorted.filter((e) => e.data.kind === 'research').map(toRole);

  return {
    profile,
    roles,
    researchRoles,
    education: educationEntries.sort((a, b) => a.data.order - b.data.order).map((e) => e.data),
    publications: publicationEntries.sort((a, b) => a.data.order - b.data.order).map((e) => e.data),
    skills: skillEntries
      .sort((a, b) => a.data.order - b.data.order)
      .map((entry) => ({
        group: entry.data.group,
        items: entry.data.items.filter((i) => i.status === 'current').map((i) => i.name),
      })),
  };
}

export function experienceRanges(model: ResumeModel): DateRange[] {
  return [...model.roles, ...model.researchRoles].flatMap((role) =>
    role.titles.map((title) => ({ start: title.start, end: title.end })),
  );
}
