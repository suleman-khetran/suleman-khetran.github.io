import { formatRange } from './dates';
import type { ResumeModel } from './resume';

export function serializeMarkdown(model: ResumeModel): string {
  const { profile } = model;
  const lines: string[] = [];

  lines.push(`# ${profile.name}`, '');
  lines.push(profile.headline, '');

  const contact = [
    `${profile.city}, ${profile.country}`,
    `[${profile.email}](mailto:${profile.email})`,
    ...profile.links.map((link) => `[${link.label}](${link.url})`),
  ];
  lines.push(contact.join(' · '), '');
  lines.push(profile.workAuthorization, '');

  lines.push('## Summary', '', profile.summary, '');

  lines.push('## Experience', '');
  for (const role of model.roles) {
    lines.push(`### ${role.company} — ${role.location}`, '');
    // Where a company has more than one title (a promotion), force month-level
    // precision on both titles so the shared boundary date reads identically
    // on the row above and the row below.
    const forceMonth = role.titles.length > 1;
    for (const title of role.titles) {
      lines.push(`**${title.name}** · ${formatRange(title.start, title.end, { forceMonth })}`, '');
      for (const bullet of title.bullets) {
        lines.push(`- ${bullet.text.replace(/\s+/g, ' ').trim()}`);
      }
      lines.push('');
    }
  }

  lines.push('## Technologies', '');
  for (const group of model.skills) {
    lines.push(`**${group.group}:** ${group.items.join(', ')}`, '');
  }

  lines.push('## Education', '');
  for (const entry of model.education) {
    lines.push(`**${entry.degree}**, ${entry.institution} · ${formatRange(entry.start, entry.end)}`);
    if (entry.thesis) lines.push('', `Thesis: ${entry.thesis.replace(/\s+/g, ' ').trim()}`);
    if (entry.note) lines.push('', entry.note.replace(/\s+/g, ' ').trim());
    lines.push('');
  }

  if (model.publications.length > 0) {
    lines.push('## Publications', '');
    for (const pub of model.publications) {
      lines.push(
        `- [${pub.title.replace(/\s+/g, ' ').trim()}](${pub.url}) — ${pub.venue}, ${pub.date}. ISBN ${pub.isbn}`,
      );
    }
    lines.push('');
  }

  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}
