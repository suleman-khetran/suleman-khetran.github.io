# Portfolio & Resume Platform — Design

**Date:** 2026-08-30
**Owner:** Muhammad Suleman Khetran
**Repo:** `suleman-khetran.github.io`
**Status:** Approved for planning

## 1. Goal

Replace the abandoned MkDocs build with a modern static site that does two jobs:

1. Present Suleman as an **Automation / Controls Engineer** to recruiters and hiring
   managers who will scan for under ten seconds.
2. Be maximally legible to machines — Google, ATS parsers, and AI search engines
   (ChatGPT, Claude, Perplexity, Google AI Overviews).

A single content layer produces the website, the on-page resume, an ATS-safe PDF, and
an Obsidian-compatible Markdown export. No output is maintained by hand.

## 2. Context

The current repo serves a **built** MkDocs Material site committed at root, while its
source lives unreferenced in `Archived/Resume/`. The last four commits edited
`index.html` directly, so source and site have permanently diverged. Additional defects:
`sitemap.xml` contains zero URLs; `extra.css`, `sakana.css`, and `sakana2.min.js` are
referenced but absent; `experience/` and `experiance/` are duplicate routes; ~9 MB of
vendored assets are mostly unused Lunr language packs.

### Candidate profile

- **Target role:** Automation / Controls Engineer (PLC, SCADA, commissioning)
- **Experience:** ~8 years total; continuous at Parkolay since February 2021
- **Work authorization:** Pakistani citizen holding Türkiye residence and work permit;
  requires sponsorship for EU / UK / US
- **Career level:** mid-to-senior individual contributor — therefore a tailored
  2–4 sentence summary is included, and the resume may run to two pages
- **No specific job description supplied** — build a master resume plus a documented
  per-application tailoring checklist

## 3. Non-goals

- No CMS, database, or server. The site is static.
- No blog at launch. The content schema leaves room for one; nothing is built.
- No multi-language support. English only.
- No preservation of the MkDocs theme, search index, or asset bundle.
- No fabricated metrics. Unknown numbers block their bullet rather than get invented.

## 4. Architecture

### 4.1 Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Astro 5 | Ships zero JS by default; best crawl profile for a content site |
| Styling | Tailwind CSS 4 | CSS-first config via `@theme`; no JS config file |
| Language | TypeScript (strict) | Content schemas are type-checked at build |
| Content | Astro Content Collections + Zod | Invalid content fails the build |
| Search | Pagefind | Static index built from output HTML; no server |
| PDF | Playwright, driving system Chromium | Already installed at `/usr/bin/chromium` on arm64 |
| Deploy | GitHub Actions → GitHub Pages | Source in `main`, artifact deployed |

Node 20.19.2 and pnpm 9.15.9 are present. Pandoc and Typst are not installed and are
not required — the PDF is printed from the site's own resume page, which keeps the PDF
and the web resume structurally identical by construction.

### 4.2 Content layer — single source of truth

```
content/
  profile.yaml            identity, contact, work authorization, headline, summary
  roles/
    parkolay.md           frontmatter: company, titles[] (each with own dates), tech[]
    pakistan-railways.md  body: bullets, one per line, no sub-bullets
    coimbra-research.md
  projects/
    robotic-parking-commissioning.md
    opcua-scada-platform.md
    license-plate-recognition.md
    generator-load-balancing.md
  education.yaml
  publications.yaml
  skills.yaml             grouped, each entry tagged current | prior
```

Every file is plain Markdown or YAML with no Astro-specific syntax, so `content/` doubles
as an Obsidian vault: wikilinks and tags pass through untouched.

**Promotions are modelled explicitly.** `roles/parkolay.md` carries a `titles[]` array —
Electronic Engineer (February 2021 – March 2022) and Electrical Automation Engineer
(March 2022 – Present) — rendered as two sub-roles under one company heading, so the
progression is visible at a glance.

**Zod schemas enforce resume rules at build time:**

- every experience bullet must contain at least one digit
- no bullet may begin with "We" or "Responsible for"
- every role requires a start date; end date is `Present` or a real date
- dates are stored as ISO and formatted for display as `June 2021 – July 2022`
- skills tagged `prior` are excluded from the resume's technologies section

Where a metric is genuinely unknown, the bullet carries `needsMetric: true`. The build
emits a warning listing every such bullet and renders the bullet with a visible
`[METRIC NEEDED]` marker in draft builds. Production builds fail if any remain.
This is the mechanism that guarantees no number is ever invented.

### 4.3 Output pipeline

```
content/  ──►  Astro build  ──►  dist/          (website, incl. /resume)
                    │
                    ├──►  Pagefind index        (dist/pagefind/)
                    ├──►  Playwright print      (dist/resume.pdf)
                    └──►  Markdown serializer   (dist/Suleman-Khetran-Resume.md)
```

The PDF step loads `dist/resume/` from a local static server, applies the print
stylesheet, and prints to PDF with headers and footers disabled. The Markdown export is
a plain serialization of the same content tree, suitable for pasting into application
forms and for the Obsidian vault.

## 5. Machine readability

This is the differentiating requirement and is specified in full.

### 5.1 Structured data

A single JSON-LD `@graph` on the home page:

- `Person` — name, `jobTitle`, `email`, `url`, `image`, `address` (city and country only,
  never a street address), `sameAs` (GitHub, LinkedIn, ORCID, X)
- `worksFor` → `Organization` (Parkolay), `alumniOf` → both universities
- `knowsAbout` — the controlled skills vocabulary from `skills.yaml`
- `hasCredential` → `EducationalOccupationalCredential` for each degree
- Two `ScholarlyArticle` nodes with ISBNs and publication venues
- `ProfilePage` wrapper with `dateModified` driven by git commit time

Project pages emit `CreativeWork`; the resume page emits `ProfilePage` plus a
`ContactPoint`.

### 5.2 AI and crawler surface

- `/llms.txt` — a concise, structured plain-text profile for AI agents, generated from
  the same content tree rather than written by hand
- `/robots.txt` explicitly allowing `GPTBot`, `ClaudeBot`, `PerplexityBot`,
  `Google-Extended`, `CCBot`, and `Applebot-Extended`
- `@astrojs/sitemap` producing a real sitemap, replacing the current empty one
- Per-page canonical URLs, Open Graph, and Twitter card metadata
- Static OG images generated at build time per page

### 5.3 ATS-safe PDF rules

Single column throughout. No tables, no text boxes, no multi-column CSS. No text
rendered inside icons or images. Standard section headings (`Experience`, `Education`,
`Skills`) that parsers recognize. All text selectable and embedded. Hyperlinks are real
anchors rendered in body colour with an underline — never raw URLs. Two pages maximum,
enforced by a build assertion on the generated page count. No photo, date of birth,
gender, nationality, marital status, or street address. No skill rating bars.

## 6. Site structure

| Route | Purpose |
|---|---|
| `/` | Hero with immediate proof: 8 years, 6 robotic parking systems commissioned, 5 countries. Selected work, core technologies, contact. |
| `/experience/` | Full reverse-chronological history with promotions shown as sub-roles |
| `/projects/` | Index of case studies |
| `/projects/[slug]/` | Individual case study: problem, approach, technologies, measured outcome |
| `/research/` | Publications with ISBNs and DOIs, thesis and dissertation, ORCID link |
| `/resume/` | Semantic single-column HTML resume plus PDF and Markdown download links |
| `/search/` | Full-text search across all content |
| `/404` | Custom, with navigation back into the site |

Redirects: `/experiance/` → `/experience/`, plus redirects from the old MkDocs routes
`/about/` and `/academics/` so existing inbound links and search results survive.

## 7. Search

**Pagefind**, run over `dist/` after the Astro build. It produces a static, chunked
index that loads on demand, so the search page costs nothing on any other route.

**Placeholder behaviour (requested):** the search input's placeholder cycles through the
candidate's actual skills — `Search "PROFINET"`, `Search "OPC UA"`, `Search "TIA
Portal"`, `Search "BabylonJS"` — driven by the same `skills.yaml` that feeds the resume,
so it can never drift from reality. The rotation is CSS-driven where possible and
respects `prefers-reduced-motion`, falling back to a single static placeholder.

**Progressive enhancement.** Search is the only interactive island on the site. Without
JavaScript the input degrades to a plain form that submits to `/search/?q=`, which
server-renders nothing but presents a complete static index of skills, roles, and
projects — so a crawler with JS disabled still reaches every page.

Search is available from the site header on every route, not only on `/search/`.

## 8. Visual direction

Editorial-industrial. The subject is control systems, so the design borrows from
technical documentation rather than from consumer SaaS: a strong typographic hierarchy,
a deliberate modular type scale, generous whitespace, a restrained palette with one
accent, and precise alignment. Data — years, counts, countries — is treated as a
first-class visual element.

Explicitly rejected, being what the current site does: shields.io badge walls, GitHub
trophy widgets, visitor counters, animated mascots, and skill percentage bars.

Motion is limited to entrance and hover transitions and is fully disabled under
`prefers-reduced-motion`. Two visual directions will be presented for selection before
the design system is committed.

Accessibility is a requirement, not a polish item: WCAG AA contrast minimum, visible
focus states, full keyboard navigation, semantic landmarks, and a skip link.

## 9. Performance budget

- Zero JavaScript on every route except `/search/`
- Search island under 15 KB gzipped before the on-demand index
- Self-hosted variable fonts, subset, `font-display: swap`, preloaded
- Lighthouse 100 for Performance, Accessibility, Best Practices, and SEO on `/` and
  `/resume/`
- Largest Contentful Paint under 1.2 s on a simulated 4G connection

## 10. Repository migration

Deleted from the working tree, recoverable from git history: `Archived/`, `assets/`
(the MkDocs bundle), `css/`, `en/`, `search/`, `image/`, `testing.html`,
`horizontalscrool.html`, `termynal.*`, `404.html`, `index.html`, and the generated
section directories `about/`, `academics/`, `experiance/`, `experience/`, `projects/`.

Content preserved by migration into `content/` before deletion: all five source
Markdown files from `Archived/Resume/docs/`, plus `assets/image/sk.ico`, `sk.png`, and
`sulemanpic.svg`.

Added: `.nojekyll`, `README.md`, `CNAME` only if a custom domain is later configured,
and a GitHub Actions workflow building on push to `main` and deploying to Pages.

The Google Analytics tag `G-VF8HLXSW8F` is carried over, loaded with `defer` and
`partytown` omitted — a single deferred script does not compromise the performance
budget.

## 11. Content corrections

These are content-layer facts, not code, and each is tracked to resolution.

| # | Issue | Resolution |
|---|---|---|
| 1 | `index.md` contains another person's resume — CharaChorder "Nexus", Red Hat partner onboarding, OpenShift certifications | Confirmed not theirs; delete |
| 2 | Bachelor's entry reads "University of Coimbra, Master of Electrical Engineering, 2011–2015" | **Resolved** — BE Electrical Engineering, Bahria University, 2011–2016 |
| 3 | Coimbra listed as a second master's degree | **Resolved** — it was a one-year Erasmus exchange within the Kocaeli MSc, not a separate credential. Listed as an exchange line under the MSc. |
| 4 | Years of experience stated as "4+", "5+", and "6+" | Standardize to a single computed figure derived from role dates |
| 5 | "commisioning", "experiance", "Refrences" misspelled | Corrected; `/experiance/` kept as a redirect only |
| 6 | Team size supervised | **Resolved** — 11: 3 electrical, 6 mechanical, 1 IT, 1 administrative |
| 7 | Park-in / park-out cycle time reduction | **Resolved** — ~25% faster retrieval, via a pathfinding algorithm derived from published research |
| 8 | Commissioning time and cost saving | **Resolved** — ~40% less on-site commissioning time per project |
| 9 | Configuration tool adoption scale | **Partial** — adopted company-wide beyond the candidate's own projects; exact site count not supplied, so no number is claimed |
| 10 | Contact details | **Resolved** — suleman.0101@gmail.com, Istanbul, Türkiye, LinkedIn / GitHub / ORCID. No phone number. |

### Verified education record

- **BE Electrical Engineering**, Bahria University — 2011–2016 (4 years)
- **MSc Electrical Engineering**, Kocaeli University — 2018–2022; thesis
  *Efficient Fault Detection Technique in Power System by Machine Learning using Fault
  Indicator Patterns*. Includes a one-year Erasmus exchange at the **University of
  Coimbra** (2019–2020), Department of Electrical and Computer Engineering / Institute
  of Systems and Robotics, on data-driven model-free fault detection using polynomial
  regression and CART classifiers.

The Coimbra period is a single line under the MSc, not a separate degree entry. The
"Research Assistant, Universidade de Coimbra" item currently listed as employment is
reclassified as research conducted during the exchange, unless confirmed to have been a
separately contracted paid position.

Any metric that later proves unavailable is represented by `needsMetric: true` in the
content files. The site is built and reviewable with those markers visible; the
production build and the PDF are gated on their resolution.

## 12. Resume content rules applied

Enforced by schema, by build assertion, or by review checklist:

- Reverse chronological order; single column; two pages maximum
- Bullet points only, no sub-bullets, no paragraphs in experience
- Every bullet leads with an active verb and contains at least one number
- First person implied — never "we"
- Dates written `June 2021 – July 2022`; month dropped for anything before 2022
- Bold restricted to company names, titles, and dates
- A dedicated "Technologies" section on page one, listing only current hands-on skills
- A tailored 2–4 sentence summary, appropriate at this career level
- Promotions shown as separate sub-roles under one company
- No photo, personal data, self-rated skills, spoken languages, or
  "references available on request"
- Internal jargon replaced with descriptions an outside reader understands — for example
  "Park Assist system" is stated as vehicle-guidance signage, not left as a product name

Because no job description was supplied, the repo also gets `TAILORING.md`: a checklist
for adapting the master resume to a specific posting, covering keyword mirroring,
bullet reordering, and the summary rewrite.

## 13. Testing and verification

- **Schema validation** — the build fails on any content violating the Zod rules
- **Link check** — no internal 404s, all external links resolve
- **HTML validation** on every generated route
- **Structured data validation** against Schema.org
- **PDF assertions** — page count at most two, text layer extractable, no images
  containing text
- **ATS simulation** — extract text from the PDF and assert that name, email, every
  employer, every title, all dates, and the technologies section are recoverable in
  reading order
- **Lighthouse CI** against the stated budget
- **Accessibility** — automated axe pass plus manual keyboard traversal

## 14. Execution plan

Work is parallelized across agents after the shared foundation exists.

**Phase 1 — Foundation (sequential).** Scaffold Astro, configure Tailwind, define
content collection schemas, migrate existing content into `content/`, remove the legacy
tree.

**Phase 2 — Parallel.**

- *Resume content* — rewrite all bullets to the impact framework, mark blocked metrics
- *Design system* — type scale, palette, spacing, components; two directions presented
- *SEO and machine surface* — JSON-LD graph, `llms.txt`, `robots.txt`, sitemap, OG images
- *PDF and export pipeline* — Playwright print, Markdown serializer, ATS assertions

**Phase 3 — Integration (sequential).** Build the pages against the chosen design,
integrate search, wire the GitHub Actions workflow.

**Phase 4 — Verification.** Run the full test matrix from section 13, then deploy.

## 15. Open questions

Resolved 2026-08-30 by the candidate: the Coimbra Erasmus exchange dates
(September 2019 – July 2020) are CONFIRMED correct, so the computed 8-year
experience figure rests on verified data. GitHub Pages source has been set to
"GitHub Actions".

Remaining, none of which block anything:

1. How many sites the configuration tool was ultimately deployed to company-wide — a
   number would strengthen that bullet, which currently claims adoption without a count
2. Whether the Coimbra research assistantship was a paid contracted position or research
   undertaken during the Erasmus exchange — it is currently rendered as research under
   the MSc, not as employment
3. Whether a custom domain is wanted, which would add a `CNAME`
