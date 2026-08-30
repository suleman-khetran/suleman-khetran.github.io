import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const buffer = await readFile('dist/resume.pdf');
const parsed = await pdfParse(buffer);
const text = parsed.text.replace(/\s+/g, ' ');

const failures = [];

if (parsed.numpages > 2) {
  failures.push(`PDF is ${parsed.numpages} pages; the maximum is 2.`);
}

const required = [
  'Muhammad Suleman Khetran',
  'suleman.0101@gmail.com',
  'Parkolay',
  'Pakistan Railways',
  'Electrical Automation Engineer',
  'Electronic Engineer',
  'Assistant Electrical Engineer',
  'Bahria University',
  'Kocaeli University',
  'Summary',
  'Experience',
  'Technologies',
  'Education',
  'Publications',
  'March 2022',
  'February 2021',
  // A prior defect silently dropped the location/contact block and the
  // work-authorization line from the PDF while the page count still
  // looked correct. A resume missing the candidate's name or contact
  // details is the worst possible failure, so these are asserted
  // explicitly rather than trusted to the general section checks above.
  'Istanbul',
  'Türkiye',
  'Authorized to work',
];

// Section headings (.section-heading in resume/index.astro) are rendered
// with `text-transform: uppercase` in print.css, which Chromium bakes
// into the actual glyphs it prints — so "Experience" appears in the PDF
// text layer as "EXPERIENCE", not in its source-document case. That is
// intentional, ATS-safe styling (uppercase section headers are a common,
// well-parsed convention), not a defect, so this check is deliberately
// case-insensitive. Everything else in the resume (names, companies,
// dates) keeps its source case, so a case-insensitive match stays a
// meaningful presence check rather than masking real omissions.
const lowerText = text.toLowerCase();
for (const needle of required) {
  if (!lowerText.includes(needle.toLowerCase())) {
    failures.push(`PDF text layer is missing: "${needle}"`);
  }
}

const banned = [/\bWe \b/, /Responsible for/, /references available on request/i, /https?:\/\//];
for (const pattern of banned) {
  if (pattern.test(text)) failures.push(`PDF text contains banned pattern: ${pattern}`);
}

const experienceIndex = lowerText.indexOf('experience');
const educationIndex = lowerText.indexOf('education');
if (experienceIndex > -1 && educationIndex > -1 && experienceIndex > educationIndex) {
  failures.push('Experience must appear before Education in reading order.');
}

// The site nav (Header.astro) renders "Experience Projects Research
// Resume" as an adjacent run. A single one of these words can legitimately
// appear in resume prose (the resume is *about* industrial projects, and
// "Experience"/"Education" are section headings), so a bare substring
// check on any one label is a landmine — it fires on ordinary content
// edits that have nothing to do with the nav leaking through. Requiring
// two nav labels to appear adjacent, in nav order, with only whitespace
// or a light separator between them is what an unstyled page leaking
// navigation actually looks like, and legitimate resume prose will not
// produce that pattern.
const NAV_LABELS = ['Experience', 'Projects', 'Research', 'Resume'];
const navRun = new RegExp(
  `\\b(?:${NAV_LABELS.join('|')})\\b[\\s·|]{0,3}\\b(?:${NAV_LABELS.join('|')})\\b`,
);
if (navRun.test(text)) {
  failures.push('PDF text contains a run of navigation labels — the print stylesheet did not apply.');
}

if (failures.length > 0) {
  console.error('ATS assertions failed:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`ATS assertions passed (${parsed.numpages} page(s), ${text.length} chars extracted).`);
