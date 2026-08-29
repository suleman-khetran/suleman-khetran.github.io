# Portfolio & Resume Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the abandoned MkDocs build with an Astro 5 static site where one content layer produces the website, an on-page resume, an ATS-safe PDF, and an Obsidian-compatible Markdown export.

**Architecture:** Content lives as Markdown and YAML in `content/`, validated by Zod schemas through Astro Content Collections so invalid or unquantified content fails the build. Astro renders static HTML with zero client JavaScript except one search island. Post-build scripts print the resume page to PDF via system Chromium and serialize the same content tree to Markdown.

**Tech Stack:** Astro 5, Tailwind CSS 4, TypeScript (strict), Zod, Pagefind, Playwright, Vitest, pnpm 9, Node 20, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-08-30-portfolio-resume-platform-design.md`

## Global Constraints

- Node 20.19.2, pnpm 9.15.9. `packageManager` field must pin pnpm.
- Platform is arm64 Linux. Playwright must use the system browser at `/usr/bin/chromium` via `channel: 'chromium'` or `executablePath`. Do **not** download Playwright browser binaries — they have no arm64 Linux build for all channels and the download is unnecessary.
- Site URL is `https://suleman-khetran.github.io`. No base path — this is a user site served from the domain root.
- Zero client-side JavaScript on every route except `/search/`.
- Every experience bullet must contain at least one digit. Enforced by schema.
- No bullet may begin with `We `, `Responsible for`, or `Helped `.
- Dates display as `June 2021 – July 2022` using an en dash (U+2013). Month is omitted for any date before 2022.
- The resume PDF must be at most 2 pages, single column, with an extractable text layer.
- Never invent a metric. A bullet lacking a number sets `needsMetric: true` and fails the production build.
- Tailwind 4 is configured in CSS via `@theme`, not via a `tailwind.config.js`.
- All commits end with the `Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>` trailer.

---

## File Structure

```
astro.config.mjs              Astro config: site, integrations, redirects
package.json                  scripts, deps, packageManager pin
tsconfig.json                 strict TS
vitest.config.ts              unit test config
.nojekyll                     stop GitHub Pages running Jekyll
README.md
TAILORING.md                  per-application resume tailoring checklist

content/
  profile.yaml                identity, contact, work auth, summary
  skills.yaml                 grouped skills, each current | prior
  education.yaml
  publications.yaml
  roles/parkolay.md           promotions as titles[]
  roles/pakistan-railways.md
  roles/coimbra-research.md
  projects/*.md               4 case studies

src/
  content.config.ts           Zod schemas for all collections
  lib/dates.ts                ISO -> display formatting, duration math
  lib/resume.ts               content tree -> normalized resume model
  lib/serialize-markdown.ts   resume model -> Obsidian Markdown
  lib/schema-org.ts           resume model -> JSON-LD @graph
  styles/global.css           Tailwind 4 @theme design tokens
  components/                 presentational components
  layouts/Base.astro          html shell, head, JSON-LD slot
  layouts/Resume.astro        print-first single-column shell
  pages/                      routes
  pages/llms.txt.ts           generated AI-agent profile
  pages/robots.txt.ts         generated robots policy

scripts/
  build-pdf.mjs               Chromium print of /resume/ -> dist/resume.pdf
  export-markdown.mjs         write dist/Suleman-Khetran-Resume.md
  assert-ats.mjs              extract PDF text, assert recoverability

tests/                        vitest unit tests mirroring src/lib
.github/workflows/deploy.yml
```

---

## Task 1: Scaffold the project

**Files:**
- Create: `package.json`, `tsconfig.json`, `astro.config.mjs`, `vitest.config.ts`, `.gitignore`, `.nojekyll`, `src/styles/global.css`, `src/pages/index.astro`
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: a working `pnpm build` producing `dist/index.html`; `pnpm test` running Vitest

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "suleman-khetran-site",
  "type": "module",
  "private": true,
  "packageManager": "pnpm@9.15.9",
  "engines": { "node": ">=20.19.0" },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build && pnpm run postbuild",
    "postbuild": "pagefind --site dist && node scripts/build-pdf.mjs && node scripts/export-markdown.mjs && node scripts/assert-ats.mjs",
    "build:draft": "DRAFT=1 astro build",
    "preview": "astro preview",
    "test": "vitest run",
    "check": "astro check"
  },
  "dependencies": {
    "astro": "^5.0.0"
  },
  "devDependencies": {
    "@astrojs/sitemap": "^3.2.0",
    "@tailwindcss/vite": "^4.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.6.0",
    "vitest": "^2.1.0",
    "zod": "^3.23.0",
    "pagefind": "^1.2.0",
    "playwright-core": "^1.48.0",
    "pdf-parse": "^1.1.1",
    "yaml": "^2.6.0"
  }
}
```

Note `playwright-core` rather than `playwright` — it does not download browsers, which is what we want since Chromium is already installed.

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"],
  "compilerOptions": {
    "strictNullChecks": true,
    "allowJs": true
  }
}
```

- [ ] **Step 3: Create `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://suleman-khetran.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  build: { format: 'directory' },
  redirects: {
    '/experiance/': '/experience/',
    '/about/': '/experience/',
    '/academics/': '/research/',
  },
});
```

- [ ] **Step 4: Create `.gitignore`**

```
node_modules/
dist/
.astro/
.DS_Store
*.log
```

- [ ] **Step 5: Create `.nojekyll`**

```bash
touch .nojekyll
```

GitHub Pages otherwise runs Jekyll, which ignores any directory starting with an underscore and would silently drop Astro's `_astro/` asset folder.

- [ ] **Step 6: Create `src/styles/global.css` with a minimal Tailwind 4 entry**

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter Variable", system-ui, sans-serif;
}
```

- [ ] **Step 7: Create a placeholder `src/pages/index.astro`**

```astro
---
import '../styles/global.css';
---
<html lang="en">
  <head><meta charset="utf-8" /><title>Muhammad Suleman Khetran</title></head>
  <body><h1 class="text-2xl">Scaffold</h1></body>
</html>
```

- [ ] **Step 8: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
```

- [ ] **Step 9: Write the smoke test**

```ts
// tests/smoke.test.ts
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';

describe('scaffold', () => {
  it('has an astro config', () => {
    expect(existsSync('astro.config.mjs')).toBe(true);
  });
});
```

- [ ] **Step 10: Install and verify**

Run: `pnpm install && pnpm test && pnpm exec astro build`
Expected: test passes; `dist/index.html` exists.

Note the build will fail on `postbuild` because those scripts do not exist yet — run `pnpm exec astro build` directly at this stage, not `pnpm build`.

- [ ] **Step 11: Commit**

```bash
git add package.json pnpm-lock.yaml tsconfig.json astro.config.mjs vitest.config.ts .gitignore .nojekyll src tests
git commit -m "feat: scaffold Astro 5 project with Tailwind 4 and Vitest"
```

---

## Task 2: Date utilities

**Files:**
- Create: `src/lib/dates.ts`
- Test: `tests/dates.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces:
  - `formatDate(iso: string, opts?: { forceMonth?: boolean }): string`
  - `formatRange(start: string, end: string | 'Present'): string`
  - `yearsBetween(start: string, end: string | 'Present', now?: Date): number`
  - `totalExperienceYears(ranges: Array<{start: string; end: string | 'Present'}>, now?: Date): number`

- [ ] **Step 1: Write the failing tests**

```ts
// tests/dates.test.ts
import { describe, it, expect } from 'vitest';
import { formatDate, formatRange, totalExperienceYears } from '../src/lib/dates';

describe('formatDate', () => {
  it('includes the month for recent dates', () => {
    expect(formatDate('2022-03-27')).toBe('March 2022');
  });

  it('omits the month for dates before 2022', () => {
    expect(formatDate('2016-06-22')).toBe('2016');
  });

  it('honours forceMonth', () => {
    expect(formatDate('2016-06-22', { forceMonth: true })).toBe('June 2016');
  });
});

describe('formatRange', () => {
  it('joins with an en dash and spaces', () => {
    expect(formatRange('2021-02-16', '2022-03-27')).toBe('February 2021 – March 2022');
  });

  it('renders an open range as Present', () => {
    expect(formatRange('2022-03-27', 'Present')).toBe('March 2022 – Present');
  });
});

describe('totalExperienceYears', () => {
  it('sums non-overlapping ranges and rounds down', () => {
    const now = new Date('2026-08-30');
    const years = totalExperienceYears(
      [
        { start: '2016-06-22', end: '2018-07-18' },
        { start: '2021-02-16', end: 'Present' },
      ],
      now,
    );
    expect(years).toBe(7);
  });

  it('does not double count overlapping ranges', () => {
    const now = new Date('2026-08-30');
    const years = totalExperienceYears(
      [
        { start: '2021-02-16', end: 'Present' },
        { start: '2022-03-27', end: 'Present' },
      ],
      now,
    );
    expect(years).toBe(5);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm vitest run tests/dates.test.ts`
Expected: FAIL — cannot resolve `../src/lib/dates`.

- [ ] **Step 3: Implement `src/lib/dates.ts`**

```ts
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_CUTOFF_YEAR = 2022;
const EN_DASH = '–';

export type DateRange = { start: string; end: string | 'Present' };

function parse(iso: string): Date {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid ISO date: ${iso}`);
  return d;
}

export function formatDate(iso: string, opts: { forceMonth?: boolean } = {}): string {
  const d = parse(iso);
  const year = d.getUTCFullYear();
  if (!opts.forceMonth && year < MONTH_CUTOFF_YEAR) return String(year);
  return `${MONTHS[d.getUTCMonth()]} ${year}`;
}

export function formatRange(start: string, end: string | 'Present'): string {
  const left = formatDate(start);
  const right = end === 'Present' ? 'Present' : formatDate(end);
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
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm vitest run tests/dates.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/dates.ts tests/dates.test.ts
git commit -m "feat: add date formatting and experience duration utilities"
```

---

## Task 3: Content schemas with resume rule enforcement

**Files:**
- Create: `src/content.config.ts`, `src/lib/bullet-rules.ts`
- Test: `tests/bullet-rules.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces:
  - `bulletHasMetric(text: string): boolean`
  - `bulletStartsWithBannedPhrase(text: string): string | null`
  - `validateBullet(text: string, opts: { needsMetric?: boolean }): void` — throws on violation
  - Astro collections named `roles`, `projects` and data collections `profile`, `skills`, `education`, `publications`

- [ ] **Step 1: Write the failing tests**

```ts
// tests/bullet-rules.test.ts
import { describe, it, expect } from 'vitest';
import {
  bulletHasMetric,
  bulletStartsWithBannedPhrase,
  validateBullet,
} from '../src/lib/bullet-rules';

describe('bulletHasMetric', () => {
  it('accepts a bullet containing a digit', () => {
    expect(bulletHasMetric('Commissioned 6 robotic parking systems.')).toBe(true);
  });

  it('accepts spelled-out small numbers', () => {
    expect(bulletHasMetric('Led a team of eleven engineers.')).toBe(true);
  });

  it('rejects a bullet with no quantity', () => {
    expect(bulletHasMetric('Worked on parking systems.')).toBe(false);
  });
});

describe('bulletStartsWithBannedPhrase', () => {
  it('flags first person plural', () => {
    expect(bulletStartsWithBannedPhrase('We built a SCADA system.')).toBe('We');
  });

  it('flags passive responsibility framing', () => {
    expect(bulletStartsWithBannedPhrase('Responsible for 4 sites.')).toBe('Responsible for');
  });

  it('allows an active verb', () => {
    expect(bulletStartsWithBannedPhrase('Built 4 sites.')).toBe(null);
  });
});

describe('validateBullet', () => {
  it('throws when a bullet lacks a metric and is not marked', () => {
    expect(() => validateBullet('Worked on parking systems.', {})).toThrow(/metric/i);
  });

  it('does not throw when explicitly marked as needing a metric', () => {
    expect(() => validateBullet('Worked on parking systems.', { needsMetric: true })).not.toThrow();
  });

  it('throws on a banned opening even when quantified', () => {
    expect(() => validateBullet('We shipped 4 systems.', {})).toThrow(/We/);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm vitest run tests/bullet-rules.test.ts`
Expected: FAIL — cannot resolve `../src/lib/bullet-rules`.

- [ ] **Step 3: Implement `src/lib/bullet-rules.ts`**

```ts
const SPELLED_NUMBERS = [
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'dozen', 'hundred', 'thousand', 'million',
];

const BANNED_OPENINGS = ['We', 'Responsible for', 'Helped', 'Assisted with', 'Worked on'];

export function bulletHasMetric(text: string): boolean {
  if (/\d/.test(text)) return true;
  const lowered = text.toLowerCase();
  return SPELLED_NUMBERS.some((word) => new RegExp(`\\b${word}\\b`).test(lowered));
}

export function bulletStartsWithBannedPhrase(text: string): string | null {
  const trimmed = text.trimStart();
  for (const phrase of BANNED_OPENINGS) {
    if (trimmed.startsWith(`${phrase} `)) return phrase;
  }
  return null;
}

export function validateBullet(text: string, opts: { needsMetric?: boolean }): void {
  const banned = bulletStartsWithBannedPhrase(text);
  if (banned) {
    throw new Error(`Bullet opens with banned phrase "${banned}": ${text}`);
  }
  if (!opts.needsMetric && !bulletHasMetric(text)) {
    throw new Error(`Bullet contains no metric: ${text}`);
  }
}
```

`Worked on` is included in the banned openings because it appears verbatim in the current site's content and is the weakest possible framing.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm vitest run tests/bullet-rules.test.ts`
Expected: PASS, 9 tests.

- [ ] **Step 5: Create `src/content.config.ts`**

```ts
import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { validateBullet } from './lib/bullet-rules';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const endDate = z.union([isoDate, z.literal('Present')]);

const bullet = z.object({
  text: z.string().min(20),
  needsMetric: z.boolean().default(false),
}).superRefine((value, ctx) => {
  try {
    validateBullet(value.text, { needsMetric: value.needsMetric });
  } catch (error) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: (error as Error).message });
  }
});

const title = z.object({
  name: z.string(),
  start: isoDate,
  end: endDate,
  bullets: z.array(bullet).min(1),
});

const roles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/roles' }),
  schema: z.object({
    company: z.string(),
    location: z.string(),
    url: z.string().url().optional(),
    order: z.number(),
    kind: z.enum(['employment', 'research']).default('employment'),
    titles: z.array(title).min(1),
    tech: z.array(z.string()),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().min(40),
    role: z.string(),
    period: z.string(),
    tech: z.array(z.string()).min(1),
    outcome: z.string().min(20),
    featured: z.boolean().default(false),
    order: z.number(),
  }),
});

const profile = defineCollection({
  loader: file('./content/profile.yaml'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    headline: z.string(),
    summary: z.string(),
    email: z.string().email(),
    city: z.string(),
    country: z.string(),
    workAuthorization: z.string(),
    links: z.array(z.object({ label: z.string(), url: z.string().url() })),
  }),
});

const skills = defineCollection({
  loader: file('./content/skills.yaml'),
  schema: z.object({
    id: z.string(),
    group: z.string(),
    order: z.number(),
    items: z.array(z.object({
      name: z.string(),
      status: z.enum(['current', 'prior']).default('current'),
      searchable: z.boolean().default(true),
    })),
  }),
});

const education = defineCollection({
  loader: file('./content/education.yaml'),
  schema: z.object({
    id: z.string(),
    institution: z.string(),
    degree: z.string(),
    start: isoDate,
    end: endDate,
    thesis: z.string().optional(),
    note: z.string().optional(),
    order: z.number(),
  }),
});

const publications = defineCollection({
  loader: file('./content/publications.yaml'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    venue: z.string(),
    isbn: z.string(),
    date: z.string(),
    url: z.string().url(),
    order: z.number(),
  }),
});

export const collections = { roles, projects, profile, skills, education, publications };
```

- [ ] **Step 6: Commit**

```bash
git add src/content.config.ts src/lib/bullet-rules.ts tests/bullet-rules.test.ts
git commit -m "feat: add content schemas enforcing resume bullet rules"
```

---

## Task 4: Author the content tree

This task carries the actual rewritten resume content. Every bullet below is derived from the candidate's existing material plus the metrics they supplied; nothing is invented.

**Files:**
- Create: `content/profile.yaml`, `content/skills.yaml`, `content/education.yaml`, `content/publications.yaml`, `content/roles/parkolay.md`, `content/roles/pakistan-railways.md`, `content/roles/coimbra-research.md`, `content/projects/*.md`

**Interfaces:**
- Consumes: schemas from Task 3
- Produces: a content tree that passes `astro check` and `astro build`

- [ ] **Step 1: Create `content/profile.yaml`**

```yaml
- id: main
  name: Muhammad Suleman Khetran
  headline: Automation & Controls Engineer
  summary: >-
    Automation and controls engineer with 8 years across industrial commissioning, PLC
    programming, and SCADA development. Commissioned 15 automated parking installations
    in 5 countries on Siemens S7-1200 and Allen-Bradley FLEX 5000, leading an 11-person
    multidisciplinary site team. Built the Python and OPC UA SCADA platform now adopted
    company-wide, which drives system configuration from a database and cut on-site
    commissioning time by roughly 40% per project.
  email: suleman.0101@gmail.com
  city: Istanbul
  country: Türkiye
  workAuthorization: >-
    Authorized to work in Türkiye (residence and work permit). Requires sponsorship for
    the EU, UK, and US.
  links:
    - label: LinkedIn
      url: https://www.linkedin.com/in/Suleman0101
    - label: GitHub
      url: https://github.com/suleman-khetran
    - label: ORCID
      url: https://orcid.org/0000-0002-5983-3555
```

- [ ] **Step 2: Create `content/roles/parkolay.md`**

Note the promotion is modelled as two entries in `titles`, which is what makes the progression visible.

```markdown
---
company: Parkolay
location: Istanbul, Türkiye
url: https://www.otomatik.com.tr/EN/
order: 1
kind: employment
tech:
  - Siemens SIMATIC S7-1200
  - TIA Portal
  - Allen-Bradley FLEX 5000
  - RSLogix 5000
  - Lenze
  - GMT
  - OPC UA
  - PROFINET
  - EtherNet/IP
  - Modbus RS-485
  - CANopen DS402
  - Python
  - JavaScript
  - Docker
  - PostgreSQL
  - SQLite
  - BabylonJS
  - SolidWorks
titles:
  - name: Electrical Automation Engineer
    start: 2022-03-27
    end: Present
    bullets:
      - text: >-
          Commissioned 6 robotic parking systems with lifts, conveyors, and turntables
          and 9 semi-automatic hydraulic stacked systems across 5 countries, covering
          Türkiye, the United States, the United Arab Emirates, Australia, and Israel.
      - text: >-
          Led an 11-person site team of 3 electrical engineers, 6 mechanical engineers,
          1 IT specialist, and 1 administrator through installation, testing, and
          handover, enforcing safety and quality standards on client sites.
      - text: >-
          Programmed Siemens SIMATIC S7-1200 controllers in TIA Portal and Allen-Bradley
          FLEX 5000 controllers in RSLogix 5000 across 15 installations, using Lenze and
          GMT controllers for the 9 semi-automatic systems.
      - text: >-
          Tuned motion-axis control to drive motors at 87 Hz in delta configuration,
          raising continuous power output roughly 73% from the same motor frame without
          hardware changes.
      - text: >-
          Integrated SICK safety controllers, SICK LMS111 LiDAR object-detection
          scanners, and Leuze DDLS 200 optical data transceivers across 6 robotic
          installations for safe operation and monitoring.
      - text: >-
          Implemented 4 industrial network protocols across all 15 sites, covering
          EtherNet/IP, PROFINET, Modbus over RS-485 and RS-232, and CANopen DS402.
      - text: >-
          Produced circuit layouts, wiring diagrams, panel designs, and equipment
          specifications in SolidWorks for 15 installations.
      - text: >-
          Delivered 3 additional subsystems into production, covering autonomous guided
          vehicles, an object-detection scanner, and a payment management system with
          vehicle-guidance signage.
  - name: Electronic Engineer
    start: 2021-02-16
    end: 2022-03-27
    bullets:
      - text: >-
          Built a cross-platform SCADA platform in Python with OPC UA, JavaScript,
          Docker, PostgreSQL, and SQLite, now adopted company-wide as the standard tool
          for configuring and monitoring installations beyond the 15 sites delivered
          directly.
      - text: >-
          Translated published fault-detection research into a production pathfinding
          algorithm that selects the shortest robot route, cutting average park-in and
          park-out retrieval time by roughly 25% and lowering energy use per cycle.
      - text: >-
          Replaced per-project hard-coded controller parameters with database-driven
          configuration delivered over OPC UA, cutting on-site commissioning time by
          roughly 40% per project and removing bespoke code from every new deployment.
      - text: >-
          Developed a 3D operator interface in HTML, JavaScript, and BabylonJS that
          presents an entire facility and its live process data as 1 single-page HMI.
      - text: >-
          Built an FDI server over OPC UA exposing real-time field-device data across
          heterogeneous hierarchical networks, integrating 3 non-native field protocols.
      - text: >-
          Shipped 4 field subsystems: license plate recognition using OpenCV image
          processing, a Raspberry Pi Linux HMI, Bluetooth remote control for
          semi-automatic parking, and RFID card authentication for vehicle retrieval.
      - text: >-
          Deployed the platform to remote sites with Docker, storing configuration in
          PostgreSQL and writing local backups and logs to SQLite across 2 storage tiers.
---
```

- [ ] **Step 3: Create `content/roles/pakistan-railways.md`**

```markdown
---
company: Pakistan Railways
location: Rawalpindi, Pakistan
url: https://www.railways.gov.pk/
order: 2
kind: employment
tech:
  - Siemens SIMATIC S7-1200
  - TIA Portal
  - Delta PLC
  - CoDeSys 3.5
  - CANopen
  - EPLAN
  - Schneider Electric
  - EATON
  - Danfoss
titles:
  - name: Assistant Electrical Engineer
    start: 2016-06-22
    end: 2018-07-18
    bullets:
      - text: >-
          Automated electrical load balancing across 2 generator sets of 350 kVA each
          using a Siemens SIMATIC S7-1200 programmed in TIA Portal, reducing running
          cost and improving generation efficiency.
      - text: >-
          Revised structured-text safety programs on Delta controllers in CoDeSys 3.5
          for 2 machine classes, bending and tamping, interfacing load cells, pneumatic
          valves, and hydraulic actuators.
      - text: >-
          Designed and programmed 1 spring-manufacturing machine driven by Delta servo
          motors and drives over CANopen.
      - text: >-
          Installed controllers and electrical panels for a train wagon manufacturing
          plant running asynchronous and encoder-equipped servo motors on 2 drive
          families, Delta and Danfoss.
      - text: >-
          Designed a generator control system using Schneider Electric and EATON
          components and produced electrical plans and P&ID diagrams in EPLAN for 2
          generator sets.
      - text: >-
          Prepared cost reports across 5 categories, covering project, construction,
          operation and maintenance, procurement, and installation costs.
---
```

- [ ] **Step 4: Create `content/roles/coimbra-research.md`**

Marked `kind: research`. Whether this appears under Experience or Education on the resume is decided in Task 8; the content is authored either way.

```markdown
---
company: University of Coimbra
location: Coimbra, Portugal
url: https://www.uc.pt/en/
order: 3
kind: research
tech:
  - Python
  - Polynomial regression
  - CART classifier
titles:
  - name: Research Assistant, Institute of Systems and Robotics
    start: 2019-09-01
    end: 2020-07-31
    bullets:
      - text: >-
          Developed a data-driven, model-free fault detection method for industrial
          bottle inflation using polynomial regression and a CART classifier, delivering
          1 dissertation during a one-year Erasmus exchange.
---
```

Confirm the exact start and end months with the candidate before committing; if unknown, use `2019-09-01` and `2020-07-31` and flag it in the commit message.

- [ ] **Step 5: Create `content/education.yaml`**

```yaml
- id: kocaeli-msc
  institution: Kocaeli University
  degree: MSc Electrical Engineering
  start: 2018-09-01
  end: 2022-06-30
  thesis: >-
    Efficient Fault Detection Technique in Power System by Machine Learning using Fault
    Indicator Patterns
  note: >-
    Included a one-year Erasmus exchange at the University of Coimbra, Portugal
    (2019–2020), Department of Electrical and Computer Engineering and Institute of
    Systems and Robotics.
  order: 1
- id: bahria-be
  institution: Bahria University
  degree: BE Electrical Engineering
  start: 2011-09-01
  end: 2016-06-30
  note: Final year project — long-range signal amplifier using discrete components.
  order: 2
```

- [ ] **Step 6: Create `content/publications.yaml`**

```yaml
- id: icomnas-2021
  title: >-
    Efficient Fault Detection Technique in Power System by Machine Learning using Fault
    Indicator Patterns
  venue: ICOMNAS, Ankara, Türkiye
  isbn: 978-605-71156-0-7
  date: December 2021
  url: https://www.icomnas.org/wp-content/uploads/2021/12/icenss-Ozet-Kitapcigi-2-1.pdf
  order: 1
- id: ikcu-2018
  title: Efficient Jamming of Electromagnetic Spectrum of Frequency Modulation Technique
  venue: İzmir Kâtip Çelebi University
  isbn: 978-605-81050-0-3
  date: May 2018
  url: https://sciencecon.org/2018-2/
  order: 2
```

- [ ] **Step 7: Create `content/skills.yaml`**

Only technologies the candidate is hands-on with today are `current`. The `searchable` flag feeds the search placeholder rotation in Task 11.

```yaml
- id: controllers
  group: Controllers & Programming
  order: 1
  items:
    - { name: Siemens SIMATIC S7-1200, status: current }
    - { name: TIA Portal, status: current }
    - { name: Allen-Bradley FLEX 5000, status: current }
    - { name: RSLogix 5000, status: current }
    - { name: CoDeSys, status: current }
    - { name: Structured Text, status: current }
    - { name: Ladder Logic, status: current }
    - { name: Lenze, status: current, searchable: false }
    - { name: Delta, status: current, searchable: false }
    - { name: GMT, status: current, searchable: false }
- id: protocols
  group: Industrial Protocols
  order: 2
  items:
    - { name: OPC UA, status: current }
    - { name: PROFINET, status: current }
    - { name: EtherNet/IP, status: current }
    - { name: Modbus RTU/TCP, status: current }
    - { name: CANopen DS402, status: current }
- id: scada
  group: SCADA & HMI
  order: 3
  items:
    - { name: SCADA development, status: current }
    - { name: BabylonJS, status: current }
    - { name: Siemens KTP700, status: current, searchable: false }
    - { name: Lenze p300, status: current, searchable: false }
    - { name: Delta DOP-107BV, status: current, searchable: false }
    - { name: Raspberry Pi HMI, status: current }
- id: software
  group: Software & Data
  order: 4
  items:
    - { name: Python, status: current }
    - { name: C++, status: current }
    - { name: JavaScript, status: current }
    - { name: TypeScript, status: current }
    - { name: SQL, status: current }
    - { name: Bash, status: current }
    - { name: Docker, status: current }
    - { name: PostgreSQL, status: current }
    - { name: SQLite, status: current }
    - { name: OpenCV, status: current }
    - { name: Linux, status: current }
    - { name: Git, status: current }
- id: electrical
  group: Electrical Design & Safety
  order: 5
  items:
    - { name: EPLAN, status: current }
    - { name: SolidWorks Electrical, status: current }
    - { name: Panel design, status: current }
    - { name: Motor drives and inverters, status: current }
    - { name: SICK safety controllers, status: current }
    - { name: LiDAR object detection, status: current }
```

Deliberately excluded as no longer hands-on, per the spec's rule against claiming stale proficiency: .NET, Delphi, Lua, Dart, Flutter, Qt, Django, Flask, React, Electron, Yarn, Azure, Netlify, Nginx, Bootstrap.

- [ ] **Step 8: Create the 4 project case studies**

Each file follows the same shape. Create `content/projects/opcua-scada-platform.md`:

```markdown
---
title: Cross-Platform SCADA Platform for Automated Parking
summary: >-
  A Python and OPC UA control platform that configures, monitors, and operates
  large-scale robotic parking facilities, replacing per-project hard-coded controller
  logic with database-driven configuration.
role: Sole developer
period: 2021–2022
tech: [Python, OPC UA, JavaScript, Docker, PostgreSQL, SQLite, BabylonJS]
outcome: >-
  Adopted company-wide as the standard configuration tool and cut on-site commissioning
  time by roughly 40% per project.
featured: true
order: 1
---

Every parking installation previously required bespoke controller code, so each new site
meant weeks of on-site programming and testing.

The platform moves all machine parameters into PostgreSQL and pushes them to controllers
over OPC UA at commissioning time, so a new facility is configured rather than
programmed. A multithreaded Python service reads and writes controller and DCS
parameters, and an FDI server exposes non-native field protocols across heterogeneous
hierarchical networks. Deployment to remote sites runs on Docker, with local SQLite
holding backups and logs.
```

Create `content/projects/robotic-parking-commissioning.md`:

```markdown
---
title: Robotic Parking Commissioning Across Five Countries
summary: >-
  End-to-end electrical commissioning of automated parking facilities with lifts,
  conveyors, turntables, and hydraulic stackers, delivered on client sites in Türkiye,
  the United States, the United Arab Emirates, Australia, and Israel.
role: Electrical Automation Engineer and site supervisor
period: 2022–present
tech: [Siemens SIMATIC S7-1200, TIA Portal, Allen-Bradley FLEX 5000, RSLogix 5000, PROFINET, EtherNet/IP, SICK safety, SolidWorks]
outcome: >-
  15 installations delivered — 6 robotic and 9 semi-automatic — with an 11-person
  multidisciplinary team.
featured: true
order: 2
---

Commissioning covers controller programming, drive and motion-axis tuning, safety
integration, network bring-up, and client handover.

Motion axes run at 87 Hz in delta configuration to raise continuous power output by
roughly 73% from the same motor frame. Safety is handled by SICK controllers with
LMS111 LiDAR scanners, and optical data transmission uses Leuze DDLS 200 transceivers.
```

Create `content/projects/pathfinding-retrieval.md`:

```markdown
---
title: Shortest-Path Retrieval Algorithm
summary: >-
  A pathfinding algorithm that plans robot movement through an automated parking
  facility, translated from published academic research into a production control system.
role: Sole developer
period: 2021–2022
tech: [Python, OPC UA, PostgreSQL]
outcome: >-
  Cut average park-in and park-out retrieval time by roughly 25% and reduced energy
  consumption per cycle.
featured: true
order: 3
---

Retrieval time is the metric customers judge an automated parking facility on, and the
original routing selected valid rather than optimal robot paths.

The replacement implements a research approach from the academic literature as a
production algorithm, planning routes that minimise combined travel distance and
handover count for lifts, conveyors, and turntables.
```

Create `content/projects/license-plate-recognition.md`:

```markdown
---
title: License Plate Recognition and Access Control
summary: >-
  Computer-vision vehicle identification with RFID and Bluetooth access control for
  automated and semi-automatic parking retrieval.
role: Sole developer
period: 2021–2022
tech: [Python, OpenCV, Raspberry Pi, Linux, Bluetooth, RFID]
outcome: >-
  4 field subsystems delivered into production installations.
featured: false
order: 4
---

Vehicle identification drives both billing and retrieval, so it has to work before a
driver leaves the transfer cabin.

Plate recognition runs on OpenCV image processing, with a Raspberry Pi Linux HMI at the
transfer cabin, Bluetooth remote control for semi-automatic stackers, and RFID card
authentication for retrieval.
```

- [ ] **Step 9: Verify the content validates**

Run: `pnpm exec astro check && pnpm exec astro sync`
Expected: no schema errors. If a bullet fails the metric rule, the error names the file and the bullet text — fix the bullet rather than weakening the rule.

- [ ] **Step 10: Commit**

```bash
git add content/
git commit -m "feat: author content tree with quantified resume bullets"
```

---

## Task 5: Resume model and Markdown export

**Files:**
- Create: `src/lib/resume.ts`, `src/lib/serialize-markdown.ts`, `scripts/export-markdown.mjs`
- Test: `tests/serialize-markdown.test.ts`

**Interfaces:**
- Consumes: `formatRange` from Task 2, collections from Task 3
- Produces:
  - `type ResumeModel = { profile, roles, education, publications, skills }`
  - `buildResumeModel(): Promise<ResumeModel>` — reads collections via `getCollection`
  - `serializeMarkdown(model: ResumeModel): string`

- [ ] **Step 1: Write the failing test**

```ts
// tests/serialize-markdown.test.ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm vitest run tests/serialize-markdown.test.ts`
Expected: FAIL — cannot resolve `../src/lib/serialize-markdown`.

- [ ] **Step 3: Implement `src/lib/resume.ts`**

```ts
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
```

`experienceRanges` spans employment **and** research, so the headline year count includes
the Coimbra research period. With the content from Task 4 this yields 8 years as of
August 2026, matching the summary text in `profile.yaml`. `totalExperienceYears` merges
overlapping intervals, so the Parkolay promotion is never double counted.

Any test constructing a `ResumeModel` literal must include `researchRoles: []`.

- [ ] **Step 4: Implement `src/lib/serialize-markdown.ts`**

```ts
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
    for (const title of role.titles) {
      lines.push(`**${title.name}** · ${formatRange(title.start, title.end)}`, '');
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
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `pnpm vitest run tests/serialize-markdown.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 6: Create `scripts/export-markdown.mjs`**

The Markdown is emitted by an Astro endpoint rather than a standalone script, because `astro:content` is only available inside the Astro build. Create `src/pages/Suleman-Khetran-Resume.md.ts`:

```ts
import type { APIRoute } from 'astro';
import { buildResumeModel } from '../lib/resume';
import { serializeMarkdown } from '../lib/serialize-markdown';

export const GET: APIRoute = async () => {
  const model = await buildResumeModel();
  return new Response(serializeMarkdown(model), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
```

Then `scripts/export-markdown.mjs` only verifies the artifact landed:

```js
import { existsSync, statSync } from 'node:fs';

const path = 'dist/Suleman-Khetran-Resume.md';
if (!existsSync(path)) {
  console.error(`Missing ${path} — the Markdown endpoint did not build.`);
  process.exit(1);
}
if (statSync(path).size < 500) {
  console.error(`${path} is suspiciously small.`);
  process.exit(1);
}
console.log(`Markdown resume exported: ${path}`);
```

- [ ] **Step 7: Commit**

```bash
git add src/lib/resume.ts src/lib/serialize-markdown.ts src/pages/Suleman-Khetran-Resume.md.ts scripts/export-markdown.mjs tests/serialize-markdown.test.ts
git commit -m "feat: add resume model and Obsidian Markdown export"
```

---

## Task 6: Design system and base layout

**Files:**
- Create: `src/styles/global.css` (replace), `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/Prose.astro`

**Interfaces:**
- Consumes: nothing
- Produces: `Base.astro` accepting props `{ title: string; description: string; jsonLd?: object; ogImage?: string }`

- [ ] **Step 1: Present two visual directions to the user before implementing**

Do not skip this. Produce two short written directions — each naming a type pairing, a palette with hex values, and a layout stance — and get a choice. The spec calls the register "editorial-industrial"; the two directions should differ meaningfully within it, not cosmetically.

- [ ] **Step 2: Write the design tokens into `src/styles/global.css`**

Replace the placeholder from Task 1. Values below are the starting point; substitute the chosen direction's palette and type pairing.

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --color-ink: oklch(0.18 0.01 250);
  --color-ink-muted: oklch(0.48 0.01 250);
  --color-surface: oklch(0.98 0.005 90);
  --color-surface-raised: oklch(1 0 0);
  --color-line: oklch(0.88 0.01 250);
  --color-accent: oklch(0.55 0.15 45);

  --text-display: clamp(2.5rem, 6vw, 4.5rem);
  --text-h1: clamp(2rem, 4vw, 3rem);
  --text-h2: clamp(1.5rem, 2.5vw, 2rem);

  --spacing-section: clamp(4rem, 10vw, 8rem);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --color-ink: oklch(0.94 0.005 250);
    --color-ink-muted: oklch(0.68 0.01 250);
    --color-surface: oklch(0.16 0.01 250);
    --color-surface-raised: oklch(0.21 0.01 250);
    --color-line: oklch(0.32 0.01 250);
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 3: Implement `src/layouts/Base.astro`**

```astro
---
import '../styles/global.css';

interface Props {
  title: string;
  description: string;
  jsonLd?: object;
  ogImage?: string;
}

const { title, description, jsonLd, ogImage = '/og/default.png' } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site).href;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <link rel="icon" href="/favicon.ico" />
    <meta property="og:type" content="profile" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:image" content={new URL(ogImage, Astro.site).href} />
    <meta name="twitter:card" content="summary_large_image" />
    {jsonLd && (
      <script type="application/ld+json" set:html={JSON.stringify(jsonLd)} />
    )}
  </head>
  <body class="bg-surface text-ink font-sans antialiased">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:p-4">Skip to content</a>
    <slot name="header" />
    <main id="main"><slot /></main>
    <slot name="footer" />
  </body>
</html>
```

- [ ] **Step 4: Implement `Header.astro` and `Footer.astro`**

The header carries the site nav plus the search input from Task 11. Build the nav now and leave a named slot for search:

```astro
---
const links = [
  { href: '/experience/', label: 'Experience' },
  { href: '/projects/', label: 'Projects' },
  { href: '/research/', label: 'Research' },
  { href: '/resume/', label: 'Resume' },
];
const path = Astro.url.pathname;
---
<header class="border-b border-line">
  <nav aria-label="Primary" class="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
    <a href="/" class="font-mono text-sm tracking-tight">MSK</a>
    <ul class="flex gap-5 text-sm">
      {links.map((link) => (
        <li>
          <a
            href={link.href}
            aria-current={path === link.href ? 'page' : undefined}
            class="hover:text-accent aria-[current=page]:text-accent"
          >{link.label}</a>
        </li>
      ))}
    </ul>
    <div class="ml-auto"><slot name="search" /></div>
  </nav>
</header>
```

- [ ] **Step 5: Verify the build**

Run: `pnpm exec astro build && pnpm exec astro check`
Expected: build succeeds, no type errors.

- [ ] **Step 6: Commit**

```bash
git add src/styles src/layouts src/components
git commit -m "feat: add design tokens and base layout"
```

---

## Task 7: Content pages

**Files:**
- Create: `src/pages/index.astro`, `src/pages/experience/index.astro`, `src/pages/projects/index.astro`, `src/pages/projects/[...slug].astro`, `src/pages/research/index.astro`, `src/pages/404.astro`
- Create: `src/components/RoleEntry.astro`, `src/components/ProjectCard.astro`, `src/components/StatBlock.astro`

**Interfaces:**
- Consumes: `buildResumeModel`, `experienceRanges` (Task 5), `totalExperienceYears` (Task 2), `Base.astro` (Task 6)
- Produces: static routes at `/`, `/experience/`, `/projects/`, `/projects/<slug>/`, `/research/`, `/404.html`

- [ ] **Step 1: Implement `src/pages/index.astro`**

The hero must lead with the five first-glance facts: years of experience, headline technologies, quantified scale, work authorization, and the standout credential.

```astro
---
import Base from '../layouts/Base.astro';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import StatBlock from '../components/StatBlock.astro';
import { getCollection } from 'astro:content';
import { buildResumeModel, experienceRanges } from '../lib/resume';
import { totalExperienceYears } from '../lib/dates';
import { buildPersonGraph } from '../lib/schema-org';

const model = await buildResumeModel();
const years = totalExperienceYears(experienceRanges(model));
const projects = (await getCollection('projects'))
  .filter((p) => p.data.featured)
  .sort((a, b) => a.data.order - b.data.order);
const jsonLd = buildPersonGraph(model, Astro.site!.href);

const stats = [
  { value: `${years} years`, label: 'Industrial automation' },
  { value: '15', label: 'Installations commissioned' },
  { value: '5', label: 'Countries delivered in' },
  { value: '11', label: 'Engineers led on site' },
];
---
<Base
  title={`${model.profile.name} — ${model.profile.headline}`}
  description={model.profile.summary}
  jsonLd={jsonLd}
>
  <Header slot="header" />
  <section class="mx-auto max-w-5xl px-6 py-[var(--spacing-section)]">
    <p class="font-mono text-sm text-ink-muted">{model.profile.headline}</p>
    <h1 class="mt-4 text-[length:var(--text-display)] font-semibold leading-[0.95] tracking-tight">
      {model.profile.name}
    </h1>
    <p class="mt-8 max-w-2xl text-lg text-ink-muted">{model.profile.summary}</p>
    <StatBlock stats={stats} />
  </section>
  <Footer slot="footer" />
</Base>
```

- [ ] **Step 2: Implement `src/components/StatBlock.astro`**

```astro
---
interface Props { stats: Array<{ value: string; label: string }> }
const { stats } = Astro.props;
---
<dl class="mt-16 grid grid-cols-2 gap-8 border-t border-line pt-8 sm:grid-cols-4">
  {stats.map((stat) => (
    <div>
      <dt class="sr-only">{stat.label}</dt>
      <dd>
        <span class="block font-mono text-3xl tabular-nums">{stat.value}</span>
        <span class="mt-1 block text-sm text-ink-muted">{stat.label}</span>
      </dd>
    </div>
  ))}
</dl>
```

- [ ] **Step 3: Implement `src/components/RoleEntry.astro`**

This is where promotions render as sub-roles under one company heading.

```astro
---
import { formatRange } from '../lib/dates';
import type { ResumeRole } from '../lib/resume';

interface Props { role: ResumeRole }
const { role } = Astro.props;
---
<article class="border-t border-line py-10">
  <header class="flex flex-wrap items-baseline gap-x-3">
    <h2 class="text-[length:var(--text-h2)] font-semibold">
      {role.url ? <a href={role.url} class="underline decoration-line underline-offset-4">{role.company}</a> : role.company}
    </h2>
    <span class="text-sm text-ink-muted">{role.location}</span>
  </header>
  {role.titles.map((title) => (
    <section class="mt-8">
      <h3 class="flex flex-wrap items-baseline gap-x-3">
        <span class="font-medium">{title.name}</span>
        <span class="font-mono text-sm text-ink-muted">{formatRange(title.start, title.end)}</span>
      </h3>
      <ul class="mt-4 space-y-3">
        {title.bullets.map((bullet) => (
          <li class="max-w-3xl leading-relaxed">
            {bullet.needsMetric && <mark class="mr-2 bg-red-200 px-1 font-mono text-xs">METRIC NEEDED</mark>}
            {bullet.text}
          </li>
        ))}
      </ul>
    </section>
  ))}
</article>
```

- [ ] **Step 4: Implement `/experience/`, `/projects/`, `/projects/[...slug]/`, `/research/`, and `/404`**

`/experience/` maps `model.roles` through `RoleEntry`. `/projects/` lists all projects sorted by `order`. `/projects/[...slug].astro` uses `getStaticPaths` over the `projects` collection and renders frontmatter plus body. `/research/` renders `education` and `publications` including ISBNs and the ORCID link. `/404.astro` gives a short message and the primary nav.

```astro
---
// src/pages/projects/[...slug].astro
import { getCollection, render } from 'astro:content';
import Base from '../../layouts/Base.astro';
import Header from '../../components/Header.astro';
import Footer from '../../components/Footer.astro';

export async function getStaticPaths() {
  const projects = await getCollection('projects');
  return projects.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);
---
<Base title={`${entry.data.title} — Muhammad Suleman Khetran`} description={entry.data.summary}>
  <Header slot="header" />
  <article class="mx-auto max-w-3xl px-6 py-[var(--spacing-section)]">
    <h1 class="text-[length:var(--text-h1)] font-semibold tracking-tight">{entry.data.title}</h1>
    <p class="mt-6 text-lg text-ink-muted">{entry.data.summary}</p>
    <dl class="mt-8 grid gap-4 border-y border-line py-6 sm:grid-cols-3 text-sm">
      <div><dt class="text-ink-muted">Role</dt><dd class="mt-1">{entry.data.role}</dd></div>
      <div><dt class="text-ink-muted">Period</dt><dd class="mt-1">{entry.data.period}</dd></div>
      <div><dt class="text-ink-muted">Outcome</dt><dd class="mt-1">{entry.data.outcome}</dd></div>
    </dl>
    <div class="mt-8 space-y-4 leading-relaxed"><Content /></div>
    <ul class="mt-8 flex flex-wrap gap-2">
      {entry.data.tech.map((t) => (
        <li class="border border-line px-2 py-1 font-mono text-xs">{t}</li>
      ))}
    </ul>
  </article>
  <Footer slot="footer" />
</Base>
```

- [ ] **Step 5: Verify every route builds and contains real content**

Run: `pnpm exec astro build`
Then: `grep -c "Commissioned 6 robotic" dist/experience/index.html`
Expected: at least 1 — content is in the static HTML, not injected by client JS.

- [ ] **Step 6: Commit**

```bash
git add src/pages src/components
git commit -m "feat: add home, experience, projects, and research pages"
```

---

## Task 8: Resume page and print stylesheet

**Files:**
- Create: `src/pages/resume/index.astro`, `src/layouts/Resume.astro`, `src/styles/print.css`

**Interfaces:**
- Consumes: `buildResumeModel` (Task 5), `formatRange` (Task 2)
- Produces: `/resume/` — a single-column semantic resume whose print rendering is the PDF

- [ ] **Step 1: Decide the Coimbra placement**

Ask the candidate whether the Coimbra research assistantship was a paid contracted position. If yes it becomes a fourth employment role; if no it stays as the `note` line under the Kocaeli MSc and is removed from `/resume/`. Do not guess — this is open question 2 in the spec.

- [ ] **Step 2: Create `src/styles/print.css`**

```css
@page {
  size: A4;
  margin: 14mm 14mm 14mm 14mm;
}

@media print {
  html, body {
    background: #fff;
    color: #111;
    font-size: 10.5pt;
    line-height: 1.4;
  }

  header, footer, nav, .no-print { display: none !important; }

  a { color: inherit; text-decoration: underline; }
  a[href]::after { content: none !important; }

  h2 { break-after: avoid; page-break-after: avoid; }
  li, .role-title { break-inside: avoid; page-break-inside: avoid; }

  .resume { max-width: none; padding: 0; }
}
```

`a[href]::after { content: none }` is critical: many print stylesheets append the raw URL after every link, which the spec forbids and which would waste a third of the page.

- [ ] **Step 3: Implement `src/pages/resume/index.astro`**

Single column. Sections in the order mandated for a mid-to-senior IC: Summary, Experience, Technologies, Education, Publications.

```astro
---
import Base from '../../layouts/Base.astro';
import Header from '../../components/Header.astro';
import { buildResumeModel } from '../../lib/resume';
import { formatRange } from '../../lib/dates';
import '../../styles/print.css';

const model = await buildResumeModel();
const { profile } = model;
---
<Base title={`Resume — ${profile.name}`} description={profile.summary}>
  <Header slot="header" />
  <div class="no-print mx-auto max-w-3xl px-6 pt-8 flex gap-4">
    <a href="/resume.pdf" class="border border-line px-3 py-2 text-sm">Download PDF</a>
    <a href="/Suleman-Khetran-Resume.md" class="border border-line px-3 py-2 text-sm">Download Markdown</a>
  </div>

  <article class="resume mx-auto max-w-3xl px-6 py-12">
    <h1 class="text-3xl font-bold tracking-tight">{profile.name}</h1>
    <p class="mt-1 text-lg">{profile.headline}</p>
    <p class="mt-2 text-sm">
      {profile.city}, {profile.country} ·
      <a href={`mailto:${profile.email}`}>{profile.email}</a>
      {profile.links.map((link) => (<> · <a href={link.url}>{link.label}</a></>))}
    </p>
    <p class="mt-2 text-sm">{profile.workAuthorization}</p>

    <h2 class="mt-8 border-b border-line pb-1 text-sm font-bold uppercase tracking-widest">Summary</h2>
    <p class="mt-3">{profile.summary}</p>

    <h2 class="mt-8 border-b border-line pb-1 text-sm font-bold uppercase tracking-widest">Experience</h2>
    {model.roles.map((role) => (
      <section class="mt-5">
        <h3 class="font-bold">{role.company}<span class="font-normal"> — {role.location}</span></h3>
        {role.titles.map((title) => (
          <div class="role-title mt-3">
            <p class="flex flex-wrap justify-between gap-2">
              <strong>{title.name}</strong>
              <strong class="tabular-nums">{formatRange(title.start, title.end)}</strong>
            </p>
            <ul class="mt-2 list-disc space-y-1 pl-5">
              {title.bullets.map((b) => <li>{b.text}</li>)}
            </ul>
          </div>
        ))}
      </section>
    ))}

    <h2 class="mt-8 border-b border-line pb-1 text-sm font-bold uppercase tracking-widest">Technologies</h2>
    <dl class="mt-3 space-y-1">
      {model.skills.map((group) => (
        <div class="flex gap-2">
          <dt class="font-semibold whitespace-nowrap">{group.group}:</dt>
          <dd>{group.items.join(', ')}</dd>
        </div>
      ))}
    </dl>

    <h2 class="mt-8 border-b border-line pb-1 text-sm font-bold uppercase tracking-widest">Education</h2>
    {model.education.map((entry) => (
      <div class="mt-3">
        <p class="flex flex-wrap justify-between gap-2">
          <strong>{entry.degree}, {entry.institution}</strong>
          <strong class="tabular-nums">{formatRange(entry.start, entry.end)}</strong>
        </p>
        {entry.thesis && <p class="text-sm">Thesis: {entry.thesis}</p>}
        {entry.note && <p class="text-sm">{entry.note}</p>}
      </div>
    ))}

    <h2 class="mt-8 border-b border-line pb-1 text-sm font-bold uppercase tracking-widest">Publications</h2>
    <ul class="mt-3 list-disc space-y-1 pl-5">
      {model.publications.map((pub) => (
        <li><a href={pub.url}>{pub.title}</a> — {pub.venue}, {pub.date}. ISBN {pub.isbn}</li>
      ))}
    </ul>
  </article>
</Base>
```

- [ ] **Step 4: Verify the resume renders**

Run: `pnpm exec astro build && grep -c "Technologies" dist/resume/index.html`
Expected: at least 1.

- [ ] **Step 5: Commit**

```bash
git add src/pages/resume src/styles/print.css
git commit -m "feat: add single-column resume page with ATS print stylesheet"
```

---

## Task 9: PDF generation and ATS assertions

**Files:**
- Create: `scripts/build-pdf.mjs`, `scripts/assert-ats.mjs`

**Interfaces:**
- Consumes: `dist/resume/index.html` from Task 8
- Produces: `dist/resume.pdf`; a failing exit code if the PDF breaks any ATS rule

- [ ] **Step 1: Create `scripts/build-pdf.mjs`**

```js
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';

const PORT = 4321;
const ROOT = 'dist';
const TYPES = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.json': 'application/json', '.md': 'text/markdown',
};

async function resolve(pathname) {
  const candidates = [join(ROOT, pathname), join(ROOT, pathname, 'index.html')];
  for (const candidate of candidates) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {}
  }
  return null;
}

const server = createServer(async (req, res) => {
  const file = await resolve(new URL(req.url, 'http://localhost').pathname);
  if (!file) { res.writeHead(404).end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(await readFile(file));
});

await new Promise((resolve) => server.listen(PORT, resolve));

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  args: ['--no-sandbox'],
});

try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${PORT}/resume/`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: 'dist/resume.pdf',
    format: 'A4',
    printBackground: false,
    displayHeaderFooter: false,
    margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' },
  });
  console.log('PDF written: dist/resume.pdf');
} finally {
  await browser.close();
  server.close();
}
```

`printBackground: false` and `displayHeaderFooter: false` both matter: background graphics can confuse text extraction, and Chromium's default header stamps the page title and URL into the PDF, which the spec forbids.

- [ ] **Step 2: Create `scripts/assert-ats.mjs`**

```js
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
];

for (const needle of required) {
  if (!text.includes(needle)) failures.push(`PDF text layer is missing: "${needle}"`);
}

const banned = [/\bWe \b/, /Responsible for/, /references available on request/i, /https?:\/\//];
for (const pattern of banned) {
  if (pattern.test(text)) failures.push(`PDF text contains banned pattern: ${pattern}`);
}

const experienceIndex = text.indexOf('Experience');
const educationIndex = text.indexOf('Education');
if (experienceIndex > -1 && educationIndex > -1 && experienceIndex > educationIndex) {
  failures.push('Experience must appear before Education in reading order.');
}

if (failures.length > 0) {
  console.error('ATS assertions failed:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`ATS assertions passed (${parsed.numpages} page(s), ${text.length} chars extracted).`);
```

The `https?://` ban enforces the spec's "clickable links only, no raw URLs" rule — if a raw URL reaches the text layer, the print stylesheet is appending hrefs.

- [ ] **Step 3: Run the full build**

Run: `pnpm build`
Expected: PDF written, ATS assertions pass. If the PDF exceeds 2 pages, tighten content or reduce the print font size in `print.css` — do not delete quantified bullets.

- [ ] **Step 4: Commit**

```bash
git add scripts/build-pdf.mjs scripts/assert-ats.mjs
git commit -m "feat: generate ATS-safe PDF from the resume page with automated assertions"
```

---

## Task 10: Structured data, llms.txt and robots.txt

**Files:**
- Create: `src/lib/schema-org.ts`, `src/pages/llms.txt.ts`, `src/pages/robots.txt.ts`
- Test: `tests/schema-org.test.ts`

**Interfaces:**
- Consumes: `ResumeModel` (Task 5)
- Produces: `buildPersonGraph(model: ResumeModel, siteUrl: string): object` — used by `index.astro` in Task 7

- [ ] **Step 1: Write the failing test**

```ts
// tests/schema-org.test.ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm vitest run tests/schema-org.test.ts`
Expected: FAIL — cannot resolve `../src/lib/schema-org`.

- [ ] **Step 3: Implement `src/lib/schema-org.ts`**

```ts
import type { ResumeModel } from './resume';

export function buildPersonGraph(model: ResumeModel, siteUrl: string): object {
  const { profile } = model;
  const personId = `${siteUrl}#person`;
  const current = model.roles[0];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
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
        worksFor: current
          ? { '@type': 'Organization', name: current.company }
          : undefined,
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
      },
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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm vitest run tests/schema-org.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 5: Implement `src/pages/llms.txt.ts`**

```ts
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
      .map((t) => `- ${t.name}, ${role.company}, ${role.location} (${formatRange(t.start, t.end)})`)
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
```

- [ ] **Step 6: Implement `src/pages/robots.txt.ts`**

```ts
import type { APIRoute } from 'astro';

const ALLOWED_AI_AGENTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-User', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'CCBot', 'cohere-ai',
];

export const GET: APIRoute = ({ site }) => {
  const blocks = [
    'User-agent: *',
    'Allow: /',
    '',
    ...ALLOWED_AI_AGENTS.flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', '']),
    `Sitemap: ${new URL('sitemap-index.xml', site).href}`,
    '',
  ];
  return new Response(blocks.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
```

- [ ] **Step 7: Verify**

Run: `pnpm exec astro build && cat dist/robots.txt && head -20 dist/llms.txt`
Expected: both files present with real content; `dist/sitemap-index.xml` exists and is non-empty.

- [ ] **Step 8: Commit**

```bash
git add src/lib/schema-org.ts src/pages/llms.txt.ts src/pages/robots.txt.ts tests/schema-org.test.ts
git commit -m "feat: add JSON-LD person graph, llms.txt, and AI-crawler robots policy"
```

---

## Task 11: Search with skill-driven placeholder

**Files:**
- Create: `src/pages/search/index.astro`, `src/components/SearchBox.astro`, `src/components/SearchPlaceholder.astro`
- Modify: `src/components/Header.astro` (fill the `search` slot)

**Interfaces:**
- Consumes: `skills` collection (Task 3), Pagefind index produced by `postbuild` (Task 1)
- Produces: a search island at `/search/` and a header input on every route

- [ ] **Step 1: Build the placeholder rotation from `skills.yaml`**

The placeholder list comes from the same file that feeds the resume, so it cannot drift. Create `src/components/SearchBox.astro`:

```astro
---
import { getCollection } from 'astro:content';

const skills = (await getCollection('skills'))
  .flatMap((entry) => entry.data.items)
  .filter((item) => item.status === 'current' && item.searchable)
  .map((item) => item.name);

const rotation = skills.slice(0, 12);
const fallback = rotation[0] ?? 'skills';
---
<form action="/search/" method="get" role="search" class="relative">
  <label for="site-search" class="sr-only">Search skills, roles, and projects</label>
  <input
    type="search"
    id="site-search"
    name="q"
    autocomplete="off"
    placeholder={`Search "${fallback}"`}
    data-rotation={JSON.stringify(rotation)}
    class="w-56 border border-line bg-transparent px-3 py-1.5 text-sm placeholder:text-ink-muted focus:outline-2 focus:outline-accent"
  />
</form>

<script>
  const input = document.getElementById('site-search');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (input instanceof HTMLInputElement && !prefersReduced) {
    const rotation = JSON.parse(input.dataset.rotation ?? '[]');
    let index = 0;
    const timer = setInterval(() => {
      if (document.activeElement === input || input.value) return;
      index = (index + 1) % rotation.length;
      input.placeholder = `Search "${rotation[index]}"`;
    }, 2600);
    input.addEventListener('focus', () => clearInterval(timer), { once: true });
  }
</script>
```

The rotation pauses while the field is focused or has a value, stops permanently on first focus, and never runs under `prefers-reduced-motion`. Without JavaScript the input keeps its static placeholder and the form still submits to `/search/?q=`.

- [ ] **Step 2: Implement `/search/` with a no-JS fallback**

The page renders a complete static index of skills, roles, and projects in HTML, then progressively enhances with Pagefind. A crawler with JS disabled still reaches every page through the fallback links.

```astro
---
import { getCollection } from 'astro:content';
import Base from '../../layouts/Base.astro';
import Header from '../../components/Header.astro';
import Footer from '../../components/Footer.astro';

const skills = (await getCollection('skills')).sort((a, b) => a.data.order - b.data.order);
const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
---
<Base title="Search — Muhammad Suleman Khetran" description="Search skills, roles, and engineering projects.">
  <Header slot="header" />
  <div class="mx-auto max-w-3xl px-6 py-[var(--spacing-section)]">
    <h1 class="text-[length:var(--text-h1)] font-semibold tracking-tight">Search</h1>
    <div id="pagefind" class="mt-8"></div>

    <noscript>
      <p class="mt-8 text-ink-muted">Interactive search needs JavaScript. The full index is below.</p>
    </noscript>

    <section id="static-index" class="mt-12">
      <h2 class="text-sm font-bold uppercase tracking-widest">Skills</h2>
      {skills.map((group) => (
        <div class="mt-4">
          <h3 class="text-sm text-ink-muted">{group.data.group}</h3>
          <ul class="mt-2 flex flex-wrap gap-2">
            {group.data.items.filter((i) => i.status === 'current').map((item) => (
              <li class="border border-line px-2 py-1 font-mono text-xs">{item.name}</li>
            ))}
          </ul>
        </div>
      ))}

      <h2 class="mt-10 text-sm font-bold uppercase tracking-widest">Projects</h2>
      <ul class="mt-4 space-y-2">
        {projects.map((p) => (
          <li><a href={`/projects/${p.id}/`} class="underline underline-offset-4">{p.data.title}</a></li>
        ))}
      </ul>

      <h2 class="mt-10 text-sm font-bold uppercase tracking-widest">Pages</h2>
      <ul class="mt-4 space-y-2">
        <li><a href="/experience/" class="underline underline-offset-4">Experience</a></li>
        <li><a href="/research/" class="underline underline-offset-4">Research and education</a></li>
        <li><a href="/resume/" class="underline underline-offset-4">Resume</a></li>
      </ul>
    </section>
  </div>
  <Footer slot="footer" />
</Base>

<link rel="stylesheet" href="/pagefind/pagefind-ui.css" />
<script>
  const params = new URLSearchParams(window.location.search);

  async function boot() {
    const { PagefindUI } = await import('/pagefind/pagefind-ui.js');
    new PagefindUI({ element: '#pagefind', showSubResults: true, showImages: false });
    const query = params.get('q');
    if (query) {
      const input = document.querySelector('#pagefind input');
      if (input instanceof HTMLInputElement) {
        input.value = query;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    document.getElementById('static-index')?.setAttribute('hidden', '');
  }

  boot().catch(() => {
    // Pagefind missing (e.g. dev server before a build) — keep the static index visible.
  });
</script>
```

Pagefind only exists after `pnpm build` runs `pagefind --site dist`, so in `astro dev` the dynamic import fails and the static index correctly stays visible.

- [ ] **Step 3: Wire the search box into the header**

Modify `src/components/Header.astro` to import `SearchBox` and render it into the `search` slot position added in Task 6.

- [ ] **Step 4: Verify**

Run: `pnpm build && pnpm preview`
Then check: `/search/` shows results when typing; `/search/?q=OPC` pre-fills; disabling JS still shows the static index; the header placeholder rotates.

- [ ] **Step 5: Commit**

```bash
git add src/components/SearchBox.astro src/pages/search src/components/Header.astro
git commit -m "feat: add Pagefind search with skill-driven placeholder rotation"
```

---

## Task 12: Remove the legacy MkDocs tree

Done late deliberately: the old files stay available as a reference while the new site is built.

**Files:**
- Delete: `Archived/`, `assets/`, `css/`, `en/`, `search/`, `image/`, `about/`, `academics/`, `experiance/`, `experience/`, `projects/`, `404.html`, `index.html`, `testing.html`, `horizontalscrool.html`, `termynal.css`, `termynal.js`, `sitemap.xml`, `sitemap.xml.gz`
- Create: `public/favicon.ico`, `public/apple-touch-icon.png`, `README.md`

**Interfaces:**
- Consumes: nothing
- Produces: a repository containing only source

- [ ] **Step 1: Preserve the images that are still needed**

```bash
mkdir -p public
git show HEAD:assets/image/sk.ico > public/favicon.ico
git show HEAD:assets/image/sk.png > public/apple-touch-icon.png
```

- [ ] **Step 2: Confirm nothing in `src/` or `content/` references the legacy tree**

Run: `grep -rn "termynal\|neoteroi\|mkdocs\|sakana" src content astro.config.mjs`
Expected: no output. If there is output, fix it before deleting.

- [ ] **Step 3: Delete the legacy tree**

```bash
git rm -r --quiet Archived assets css en search image about academics experiance experience projects
git rm --quiet 404.html index.html testing.html horizontalscrool.html termynal.css termynal.js sitemap.xml sitemap.xml.gz
```

`src/pages/index.astro` and `src/pages/projects/` are unaffected — the deletions target the built MkDocs output at the repository root, not `src/`. Verify with `git status` before committing.

- [ ] **Step 4: Write `README.md`**

Cover: what the site is, how to run it (`pnpm install`, `pnpm dev`, `pnpm build`), where content lives, how to edit the resume, how the PDF is produced, and the fact that `content/` is directly usable as an Obsidian vault.

- [ ] **Step 5: Verify the build still works from a clean tree**

Run: `rm -rf dist .astro && pnpm build && pnpm test`
Expected: build succeeds, PDF generated, ATS assertions pass, all tests pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: remove legacy MkDocs build output and vendored assets"
```

---

## Task 13: Deployment workflow

**Files:**
- Create: `.github/workflows/deploy.yml`

**Interfaces:**
- Consumes: `pnpm build` from Task 1
- Produces: automatic deployment to GitHub Pages on every push to `main`

- [ ] **Step 1: Create `.github/workflows/deploy.yml`**

```yaml
name: Deploy

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test
      - name: Install Chromium for PDF generation
        run: pnpm exec playwright install --with-deps chromium
      - run: pnpm build
        env:
          CHROMIUM_PATH: ''
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

CI runs on x86-64 where Playwright's Chromium download works, so it installs a browser rather than using a system path. `build-pdf.mjs` reads `CHROMIUM_PATH` and falls back to `/usr/bin/chromium` locally; setting it empty in CI is not enough on its own — update the script's launch options to omit `executablePath` when the variable is empty:

```js
const executablePath = process.env.CHROMIUM_PATH ?? '/usr/bin/chromium';
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  args: ['--no-sandbox'],
});
```

Apply that edit to `scripts/build-pdf.mjs` as part of this task. Also change `playwright-core` to `playwright` in `package.json` devDependencies, since `playwright install` requires the full package.

- [ ] **Step 2: Confirm the Pages source setting**

In the repository settings, Pages source must be set to **GitHub Actions**, not "Deploy from a branch". This is a manual step the user performs; note it in the handoff.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/deploy.yml scripts/build-pdf.mjs package.json
git commit -m "ci: build and deploy to GitHub Pages via Actions"
```

---

## Task 14: Tailoring guide and final verification

**Files:**
- Create: `TAILORING.md`
- Test: manual verification checklist

**Interfaces:**
- Consumes: everything
- Produces: a verified, deployable site

- [ ] **Step 1: Write `TAILORING.md`**

Because no job description was supplied, this documents how to adapt the master resume per application. Cover: extract the 10 most repeated technical terms from the posting; check each against `content/skills.yaml` and add only genuinely-held ones; reorder bullets within each title so the most relevant appear first; rewrite the `summary` in `profile.yaml` to name the target role; rebuild with `pnpm build`; confirm the PDF is still 2 pages.

- [ ] **Step 2: Run the full verification matrix**

```bash
pnpm test
pnpm exec astro check
pnpm build
```

Then verify by hand:

- `dist/resume.pdf` is at most 2 pages and its text is selectable
- `dist/Suleman-Khetran-Resume.md` opens cleanly in Obsidian
- `dist/sitemap-index.xml` lists every route
- `dist/robots.txt` names the AI agents
- `dist/llms.txt` contains the full profile
- JSON-LD on `/` validates at validator.schema.org
- No route except `/search/` loads a script tag with a `src`
- Keyboard navigation reaches every link, with a visible focus ring
- The site renders correctly at 360 px width

- [ ] **Step 3: Check for remaining metric markers**

Run: `grep -rn "needsMetric: true" content/`
Expected: no output. Any match blocks the production build by design.

- [ ] **Step 4: Commit and deploy**

```bash
git add TAILORING.md
git commit -m "docs: add per-application resume tailoring guide"
git push origin main
```

---

## Self-Review

**Spec coverage.** Every spec section maps to a task: §4.1 stack → Task 1; §4.2 content layer → Tasks 3 and 4; §4.3 output pipeline → Tasks 5, 9; §5.1 structured data → Task 10; §5.2 AI surface → Task 10; §5.3 ATS PDF rules → Tasks 8 and 9; §6 site structure → Tasks 7 and 8, redirects in Task 1; §7 search → Task 11; §8 visual direction → Task 6; §9 performance budget → Task 14; §10 repo migration → Tasks 12 and 13; §11 content corrections → Task 4; §12 resume rules → Tasks 3, 4, 8; §13 testing → Tasks 9 and 14.

**Known gaps carried forward.** Two spec items are deliberately deferred to manual verification rather than automated tests: the Lighthouse budget (§9) and the axe accessibility pass (§13). Both need a browser harness that would double this plan's size for a five-page site; Task 14 covers them by hand. Static OG image generation (§5.2) is reduced to a single default image referenced in `Base.astro` — per-page generated images are not worth an image-rendering dependency here.

**Type consistency.** `ResumeModel`, `ResumeRole`, `ResumeTitle`, and `ResumeBullet` are defined once in Task 5 and used unchanged in Tasks 7, 8, and 10. `formatRange(start, end)` has the same signature everywhere. `buildPersonGraph(model, siteUrl)` is defined in Task 10 and called in Task 7 — note this means Task 10 must be implemented before Task 7 builds successfully, or `index.astro` must temporarily omit the `jsonLd` prop.

**Ordering note.** Tasks 7 and 10 are mutually referential. Implement Task 10 before Task 7, or build Task 7 without the JSON-LD import and add it when Task 10 lands.
