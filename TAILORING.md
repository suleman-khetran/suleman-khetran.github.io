# Tailoring guide

This repo holds one MASTER resume — every fact in `content/` is true for
every application. There is no per-job branch and no per-job content
directory. When you're applying somewhere specific, you tailor by editing
the master content in place, rebuilding, checking the output, and reverting
(or committing, if the edits are genuine improvements) afterward. This is a
15-30 minute procedure, not a rewrite.

Do this for every application that has an actual job posting attached. If
you don't have a posting (cold outreach, referral), skip straight to
`pnpm build` and ship the master as-is.

## 1. Extract terms from the posting

Paste the job description into a scratch file and pull out the ~10 most
repeated technical terms — tool names, protocols, standards, methodologies.
Frequency is a good enough proxy; you don't need NLP for this, just read it
twice and count.

For each term, check it against `content/skills.yaml`:

- **Already listed** → good, no action. Bullets that use it are naturally
  relevant; see step 2.
- **Not listed, and you genuinely use it today** → add it to the correct
  group in `skills.yaml`, following the existing shape
  (`{ name: X, status: current }`). If it's a real skill you'd rather not
  surface everywhere, mark `searchable: false` per the existing examples
  (`Lenze`, `Delta`, `GMT`) — it stays in the data but doesn't get pulled
  into every search index entry.
- **Not listed, and you don't actually use it** → do not add it. See the
  warning below.

**Do not add a skill you cannot discuss competently in an interview.**
A recruiter's ATS keyword match gets you a phone screen; the phone screen
is where an invented skill gets found out in the first two minutes, and
that costs you the whole application, not just the point you were trying to
score. Padding `skills.yaml` with a term lifted from the posting because it
"can't hurt" is a worse outcome than an honest gap. If the posting wants
something you don't have, either the fit is imperfect (fine, apply anyway
on the strength of what you do have) or it's a skill worth actually
learning before the next application — not before this one.

## 2. Reorder bullets within each title

Bullets live in `content/roles/*.md`, nested under each entry in a role's
`titles[]` array, one YAML list per title:

```yaml
titles:
  - name: Assistant Electrical Engineer
    start: "2016-06-22"
    end: "2018-07-18"
    bullets:
      - text: >-
          Automated load balancing across 2 generator sets...
      - text: >-
          Revised structured-text safety programs on Delta controllers...
```

Reordering is nothing more than moving list items up or down within that
one `bullets:` array, per title. You are not rewriting content, not adding
bullets, not deleting them — the master resume's facts don't change between
applications, only their prominence. For each title, read the posting's
terms from step 1 and move the bullets that hit the most of them to the
top. The PDF and web resume both render bullets in source order, so this is
the entire mechanism — there's no separate "priority" field.

Don't reorder across titles or across roles; `order` on each role and the
`start`/`end` dates control that, and changing them would misstate work
history.

## 3. Rewrite the summary

`content/profile.yaml` has one `summary` field. Rewrite it to name the
target role explicitly — e.g. "...targeting a PLC Controls Engineer role
at [company/domain]..." or just the role title if you'd rather keep it
company-agnostic for reuse. Keep it 2-4 sentences: what you are, the
strongest 1-2 quantified achievements, done. Don't let this balloon into a
cover letter — the summary sits above the fold on both the PDF and the web
resume, and a summary that runs long pushes real content off the first
page.

Revert this field (or write a fresh generic version) once the application
is submitted, unless you're comfortable leaving the master resume aimed at
one company.

## 4. Rebuild and check the page count

```bash
pnpm build
```

This runs the full chain: `astro build`, Pagefind indexing, PDF generation,
markdown export, then `scripts/assert-ats.mjs`. **The build fails outright
if the PDF exceeds 2 pages** — `assert-ats.mjs` checks `parsed.numpages`
and throws if it's over 2. Adding a skill or expanding the summary can be
exactly enough to push a line onto a third page, so treat a successful
`pnpm build` as your confirmation, not an assumption. If it fails on page
count, the fix is to cut, not to shrink fonts or margins by hand — remove a
lower-priority bullet (there usually is one, now that you've reordered) or
tighten the summary further.

## 5. The build gates, and how to satisfy them honestly

`scripts/assert-ats.mjs` and `src/lib/bullet-rules.ts` enforce these rules
on every bullet, unconditionally:

- **Every bullet needs a number.** `bulletHasMetric()` requires a digit or
  a spelled-out number (`one` through `ten`, `dozen`, `hundred`,
  `thousand`, `million`) somewhere in the text. This is checked at content
  build time via `src/content.config.ts`, so a bullet with no metric fails
  the build before it ever reaches the PDF step.
- **No bullet may open with a banned phrase.** `We `, `Responsible for`,
  `Helped `, `Assisted with`, `Worked on` are banned as *openings*
  (`bulletStartsWithBannedPhrase`) — checked unconditionally, even on
  `needsMetric: true` bullets. These phrases describe involvement without
  claiming ownership or result; rewrite to lead with the action and its
  outcome instead ("Automated X, cutting Y by Z%" not "Was responsible for
  automating X").
- **`needsMetric: true` is the one sanctioned escape hatch, and it is
  narrow.** Set it on a bullet only when the number is real, exists, and
  you genuinely don't have it on hand yet (e.g. you know a rollout cut
  changeover time but haven't gone back to pull the exact percentage). It
  does not exempt the bullet from the banned-opening rule, and it is
  **not a way to skip the metric requirement because you don't want to dig
  up a number.** If a bullet has no metric and never will (the achievement
  genuinely isn't quantifiable), the right move is to rewrite it so it
  doesn't need one to be true, or cut it — not to flag it and move on.

**Do not invent a metric to satisfy the gate.** A fabricated "40%" that you
can't defend under a follow-up question in an interview is worse than
`needsMetric: true` left in place (which at least is honest about the gap,
though it still must be resolved before a production build — see step 7)
or the bullet being cut entirely. The gate exists to keep the resume
honest and specific; defeating it with a made-up number defeats the point
of having it.

## 6. Deliverables

A successful `pnpm build` produces, among other outputs:

- `dist/resume.pdf` — the ATS-checked, ≤2-page PDF.
- `dist/Suleman-Khetran-Resume.md` — a plain-text/Markdown export of the
  same resume, generated by `scripts/export-markdown.mjs`, for pasting into
  application forms or Obsidian.

## 7. Before submitting: clear metric markers

```bash
grep -rn "needsMetric: true" content/
```

This must return no output before you ship. A `needsMetric: true` bullet
still renders (with a visible "metric needed" flag in the web UI, per
`RoleEntry.astro`) — it's a content-authoring aid, not a build blocker by
itself. But it means a bullet is going out with a known, unresolved gap. Go
find the real number, or rewrite/cut the bullet, before submitting an
application built from this content.

## 8. Switching the visual theme

The site has two themes, `datasheet` (light-first, precision-engineering
documentation look — the default) and `controlroom` (dark-first, HMI-screen
look). Switching is a single line in `src/config.ts`:

```ts
export const THEME: 'datasheet' | 'controlroom' = 'datasheet';
```

Change the string, rebuild. There's no runtime toggle — the value is
stamped onto the root element at build time — so pick the one that fits the
target company's tone (or your own preference) before generating the PDF
you'll actually send.

## Quick checklist

1. Extract ~10 terms from the posting.
2. Check each against `content/skills.yaml`; add only what you genuinely
   use today.
3. Reorder bullets within each `titles[].bullets` array, most relevant
   first.
4. Rewrite `profile.yaml`'s `summary` to name the target role (2-4
   sentences).
5. `pnpm build` — confirm it succeeds (this includes the ≤2-page PDF gate).
6. `grep -rn "needsMetric: true" content/` — confirm no output.
7. Pull `dist/resume.pdf` and `dist/Suleman-Khetran-Resume.md` for the
   application.
8. Revert the summary (and any skills additions you don't want permanent)
   once submitted, unless you're intentionally keeping them.
