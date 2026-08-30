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
  'Experience',
  'Technologies',
  'Education',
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

// The site nav (Header.astro) renders the run "Experience Projects
// Research Resume". None of those four words appear consecutively
// anywhere in the resume content itself — the resume's own "Experience"
// heading is followed by role content, not "Projects" — so this run
// showing up in the text layer means print.css failed to hide `nav` and
// the PDF is unstyled site chrome rather than the resume. "Projects" in
// particular never appears anywhere in the resume body at all, which
// makes it a clean, unambiguous tripwire on its own.
if (/Projects\s*Research\s*Resume/.test(text) || text.includes('Projects')) {
  failures.push('PDF text layer contains site navigation labels; the print stylesheet did not hide <nav>.');
}

if (failures.length > 0) {
  console.error('ATS assertions failed:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`ATS assertions passed (${parsed.numpages} page(s), ${text.length} chars extracted).`);
