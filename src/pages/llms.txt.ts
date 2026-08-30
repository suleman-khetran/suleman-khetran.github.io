import type { APIRoute } from 'astro';
import { buildResumeModel, experienceRanges } from '../lib/resume';
import { totalExperienceYears, formatRange } from '../lib/dates';

export const GET: APIRoute = async ({ site }) => {
  const model = await buildResumeModel();
  const years = totalExperienceYears(experienceRanges(model));
  const base = site!.href.replace(/\/$/, '');

  const body = `# ${model.profile.name}

> ${model.profile.headline} based in ${model.profile.city}, ${model.profile.country}, with ${years} years of experience. ${model.profile.summary}

## Contact
- Email: ${model.profile.email}
${model.profile.links.map((l) => `- ${l.label}: ${l.url}`).join('\n')}

## Work authorization
${model.profile.workAuthorization}

## Experience
${model.roles
  .map((role) =>
    role.titles
      .map(
        (t) =>
          `- ${t.name}, ${role.company}, ${role.location} (${formatRange(t.start, t.end, { forceMonth: role.titles.length > 1 })})`,
      )
      .join('\n'),
  )
  .join('\n')}

## Core technologies
${model.skills.map((g) => `- ${g.group}: ${g.items.join(', ')}`).join('\n')}

## Education
${model.education.map((e) => `- ${e.degree}, ${e.institution} (${formatRange(e.start, e.end)})`).join('\n')}

## Publications
${model.publications.map((p) => `- ${p.title}. ${p.venue}, ${p.date}. ISBN ${p.isbn}. ${p.url}`).join('\n')}

## Pages
- ${base}/ : Overview
- ${base}/experience/ : Full work history
- ${base}/projects/ : Engineering case studies
- ${base}/research/ : Publications and education
- ${base}/resume/ : Resume, with PDF and Markdown downloads
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
