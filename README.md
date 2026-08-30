# Suleman Khetran — Portfolio & Resume

Personal portfolio and resume site, built with [Astro 5](https://astro.build). It's a static
site: no client-side JavaScript on any route except `/search/`, which is powered by
[Pagefind](https://pagefind.app). The build also produces a print-perfect two-page resume PDF
and a plain-Markdown copy of the same resume, both generated from the exact same content the
web pages render from — there is only one source of truth for "what does my resume say," never
two documents that can drift apart.

Deploys to GitHub Pages at the repository's Pages URL. (The GitHub Actions workflow that
automates that deploy is tracked as a separate task and may not exist yet in this checkout —
check `.github/workflows/` before assuming CI publishes on push.)

## Getting started

```bash
pnpm install
pnpm dev      # local dev server with hot reload
pnpm build    # production build -> dist/
pnpm preview  # serve the built dist/ locally, to sanity-check what actually shipped
```

`pnpm build` does more than `astro build`. It's a pipeline (see the `postbuild` script in
`package.json`):

1. `astro build` — renders every route to `dist/`.
2. `pagefind --site dist` — indexes the built HTML for the `/search/` page.
3. `scripts/build-pdf.mjs` — renders the `/resume/` page to `dist/resume.pdf` using a headless
   Chromium binary's own `--print-to-pdf` flag (not Playwright — headless Chromium on this
   arm64 device hangs on `http://` URLs, so the script rewrites asset paths and prints a
   `file://` copy of the already-built HTML instead; see the comment at the top of that file
   before touching it).
4. `scripts/export-markdown.mjs` — serializes the same resume content to
   `dist/Suleman-Khetran-Resume.md`.
5. `scripts/assert-ats.mjs` — parses the generated PDF back out with `pdf-parse` and fails the
   build if it isn't exactly 1–2 pages, or if it's missing any of the strings an
   applicant-tracking system (or a human skimming it) would expect to find — name, contact
   details, employer names, dates, section headers. This exists because a prior defect silently
   dropped the contact block from the PDF while the page count still looked fine; don't remove
   it to "fix" a failing build without reading why it's failing first.

If `pnpm build` fails at step 5, the PDF itself is broken — go fix the resume content or the
render pipeline, not the assertion.

Run the test suite with `pnpm vitest run` (or `pnpm test`, same thing). `pnpm check` runs
`astro check` for type errors across `.astro` files.

## Content lives in `content/`, and it's an Obsidian vault

Everything the site renders — profile, work history, projects, education, publications, skills
— is plain Markdown and YAML under `content/`, not hardcoded in `.astro` templates or buried in
a CMS. Open the `content/` directory directly as an Obsidian vault if you want to edit it with
Obsidian's editor, wikilinks, or graph view — nothing about it is Astro-specific or requires the
dev server to be running. The site build reads these same files at build time via Astro content
collections (see `src/content.config.ts` or equivalent).

Structure:

- `content/profile.yaml` — name, contact info, summary.
- `content/roles/*.md` — one file per job. Frontmatter holds company, dates, tech stack; the
  body/`bullets` list holds the actual resume bullets for that role.
- `content/projects/*.md` — one file per portfolio project.
- `content/education.yaml`, `content/skills.yaml`, `content/publications.yaml` — flat structured
  data.

## Editing the resume — and why the build might reject your bullet

Resume bullets go through automated rules in `src/lib/bullet-rules.ts`, enforced by both a
vitest suite (`tests/bullet-rules.test.ts`) and the ATS assertion step in the build pipeline.
Two rules, both unconditional:

1. **Every bullet needs a quantified metric.** A digit, or a spelled-out number ("eleven",
   "dozen", etc.). "Commissioned parking systems for industrial clients" fails; "Commissioned 6
   robotic parking systems across 5 countries" passes. If you genuinely don't have the number
   yet, mark the bullet `needsMetric: true` in its frontmatter rather than inventing a figure —
   that's the sanctioned way to land a bullet before the metric is confirmed, not a bypass.
2. **No banned openings.** Bullets can't start with "We", "Responsible for", "Helped", "Assisted
   with", or "Worked on" — this rule applies even to a bullet marked `needsMetric: true`. Rewrite
   with an active verb: "Built", "Commissioned", "Led", "Programmed", etc.

If a bullet trips either rule, the fix is to rewrite the bullet with a real number and a strong
verb — not to weaken the check in `bullet-rules.ts` or delete the assertion from
`scripts/assert-ats.mjs`. Those exist specifically to keep the resume from regressing into vague
filler.

After editing content, regenerate the PDF and Markdown copies by just running `pnpm build` —
both are build artifacts, not something to hand-edit. They land in `dist/resume.pdf` and
`dist/Suleman-Khetran-Resume.md` and are not committed to the repo.

## Switching the visual theme

The whole site's look is a single build-time constant in `src/config.ts`:

```ts
export const THEME: 'datasheet' | 'controlroom' = 'datasheet';
```

`'datasheet'` is a light-first "precision engineering documentation" look; `'controlroom'` is a
dark-first HMI-screen look. `src/layouts/Base.astro` stamps this value onto the root element as
`data-theme`, and `src/styles/global.css` defines both palettes keyed off that attribute. There
is deliberately no runtime theme switcher (that would require shipping JS on every page) — change
the constant, rebuild, redeploy.

## Where the spec and plan live

This site was built from a written spec and an implementation plan, both still in the repo under
`docs/superpowers/`:

- `docs/superpowers/specs/2026-08-30-portfolio-resume-platform-design.md` — the design spec:
  what the site is, its constraints, its non-negotiables.
- `docs/superpowers/plans/2026-08-30-portfolio-resume-platform.md` — the task-by-task
  implementation plan this repo was built against.

Read those first if something about the current architecture looks like an odd choice — it
probably was decided deliberately, and the reasoning is written down there rather than only in
commit messages.
