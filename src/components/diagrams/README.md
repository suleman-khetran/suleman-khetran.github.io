# Diagram house style

Set by `ConveyorLift.astro`, the reference diagram. Every later diagram
(safety, electrical single-line, P&ID, Industry 4.0 stack, CoDeSys/motion
control, servo drive, robotic AGV, image-processing pipeline) should read as
drawn by the same hand, on the same paper, by someone who actually programs
this equipment — not stock illustration, not flat corporate vector art, no
emoji or icon fonts.

## Canvas and frame

- `<svg viewBox="0 0 900 <H>">` — pick a height that keeps the drawing's
  aspect ratio sane; `ConveyorLift` uses 460. Never a fixed pixel size —
  the SVG is `width: 100%; height: auto;` inside a `.diagram-frame`.
- Wrap every diagram: `<figure class="diagram reveal-on-enter"><div
  class="diagram-frame"><svg>…</svg></div><figcaption class="diagram-caption">…</figcaption></figure>`.
- `.diagram-frame` carries the panel chrome (`background:
  var(--color-surface-raised); border: 1px solid var(--color-line);`) — the
  SVG itself has no background, so it always sits correctly in light or dark
  mode.
- Draw a light `line-hair` rectangle as the facility/panel frame and a
  slightly heavier `line-ground` baseline — this reads as a section elevation
  even before any machine is drawn, and keeps every diagram anchored to a
  shared "ground line" convention.

## Stroke system (all tokens, never a literal colour)

```css
.line-hair  { stroke: var(--color-line);       stroke-width: 1; }     /* structure, guides */
.line-thin  { stroke: var(--color-ink-muted);  stroke-width: 1.25; }  /* secondary detail, sensors, arrows */
.line-med   { stroke: var(--color-ink);        stroke-width: 1.75; }  /* the machine itself — primary subject */
.line-ground{ stroke: var(--color-line);       stroke-width: 1.5; }   /* baseline only */
.dashed     { stroke-dasharray: 3 4; }                                /* motion path, scan field, connector */
```

All strokes: `fill: none; stroke-linecap: round;` (and `stroke-linejoin:
round` for anything with corners) — that rounding is most of what reads as
"drawn by hand" rather than "drawn by a plotter."

## The hand-drawn wobble

One `<filter>` per diagram, applied to a single `<g>` wrapping ALL the
linework (not text, not the moving subject — see below):

```xml
<filter id="<prefix>-sketch" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.014 0.035" numOctaves="2" seed="7" result="noise" />
  <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.8" xChannelSelector="R" yChannelSelector="G" />
</filter>
<g class="<prefix>-linework" filter="url(#<prefix>-sketch)"> ... </g>
```

Keep `scale` in the 2–3 range. Higher reads as broken/glitchy, not
hand-drawn — readability is the priority, the wobble is a seasoning, not the
dish. Give every diagram its own `seed` (any small integer) so multiple
diagrams on one page don't wobble in visual lockstep. Do **not** put text or
the animated subject inside the filtered group — text must stay crisp for
legibility, and a moving element inside a displacement-mapped group jitters
distractingly as it animates.

## Annotation pattern (leader lines + labels)

Every callout is a `<g class="callout">` with a `<path class="leader">`
(thin, `var(--color-ink-muted)`, elbowed with one or two line segments —
mirrors real drafting leader lines) and a `<text class="label">` in
`var(--font-mono)` at `11px`, `var(--color-ink-muted)`. Use `.label-center`
(`text-anchor: middle`) for labels directly above a component; default is
`text-anchor: start`. Keep every label and its leader fully inside the
viewBox with margin to spare — check this by rendering the SVG standalone,
not just eyeballing coordinates (see "How to preview" below); text that
clips off-canvas is the single easiest way to break this house style.

Label copy is short and technical: component + drive/protocol + one real
number when you have one from `content/**` (never invent a metric — if the
content doesn't supply one, name the protocol/standard instead, as the
turntable and lift callouts do).

## Arrowheads

One shared `<marker>` per direction, referenced by `marker-end`:

```xml
<marker id="<prefix>-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
  <path d="M0,0 L8,4 L0,8" class="marker-path" />
</marker>
```

`.marker-path { fill: none; stroke: var(--color-ink-muted); stroke-width: 1.25; stroke-linejoin: round; }`
— an open chevron, not a filled triangle; keeps the whole diagram in the
same "drawn with a pen" register.

## The animation hook — `scrub-on-scroll`

Primary system lives in `src/styles/motion.css` / `src/scripts/motion.ts`;
read that file's header comment first. For a diagram specifically:

1. Give the diagram's outer frame a **named view-timeline** inside
   `@supports (animation-timeline: view()) { … }`:
   ```css
   .diagram-frame {
     view-timeline-name: --<prefix>-scroll;
     view-timeline-axis: block;
   }
   ```
2. Any element inside that should move/reveal as the diagram scrolls binds
   to that same named timeline with its own `animation-range`, so multiple
   things can be sequenced against one continuous scroll (a car driving
   through three stages, in `ConveyorLift`, is one `offset-path` animation
   from `animation-range: entry 0% cover 70%`; the callouts fade in over
   `entry 10% cover 45%`).
3. Outside that `@supports` block, and again under `@media
   (prefers-reduced-motion: reduce)`, force every animated property to its
   **resting, fully-legible value** with `animation: none !important` (or
   just don't apply the animation rule at all — see `ConveyorLift`'s
   `.car-mover` default `offset-distance`, which is a real static value, not
   `0%` or an off-canvas position). A diagram must be a complete, correct,
   readable picture with JavaScript off and/or no scroll-timeline support —
   never a diagram frozen mid-animation in a confusing pose.
4. The plain `.scrub-on-scroll` utility class (unnamed, self-timeline) from
   `motion.css` is for the simpler case — a single element that should
   animate based on when it individually enters the viewport, no
   cross-element sequencing needed.
5. `.reveal-on-enter` on the outer `<figure>` (see `ConveyorLift`) gives the
   whole diagram a fade/rise as it scrolls into view, on top of whatever the
   diagram animates internally.

## Caption pattern

Every diagram ends with:

```astro
<figcaption class="diagram-caption">
  One plain-language sentence: what this shows, and why it matters on a real
  site — e.g. "…so a driver's car reaches a stall in under two minutes."
</figcaption>
```

`.diagram-caption { max-width: var(--measure, 68ch); font-size:
var(--text-small); color: var(--color-ink-muted); line-height:
var(--leading-body, 1.6); }`. One sentence. It's the thing a recruiter reads;
the diagram itself is what a technical reader checks.

## Accessibility pattern

```astro
<svg role="img" aria-labelledby="<prefix>-title <prefix>-desc">
  <title id="<prefix>-title">Short name of the diagram</title>
  <desc id="<prefix>-desc">One or two real sentences describing what's shown — enough that someone who can't see the image understands the mechanism, not just the topic.</desc>
  ...
</svg>
```

`<title>`/`<desc>` over a bare `aria-label` because the description usually
needs more than one short phrase to actually convey a mechanism. Every
`<prefix>` must be unique per diagram (`clt-title`/`clt-desc` for
ConveyorLift) — duplicate IDs across diagrams on the same page break
`aria-labelledby`.

## How to preview a diagram in isolation

Headless Chromium on this machine hangs on `http://` URLs, so you cannot
screenshot the dev server. Build a throwaway static HTML file under `/tmp`
that inlines the diagram's rendered SVG markup plus the token values and
class rules it depends on (copy the `:root` values from
`src/styles/global.css`), then:

```
chromium --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage \
  --window-size=1200,900 --screenshot=/tmp/d.png "file:///tmp/harness.html"
```

Never pass `--single-process`, `--no-zygote`, or `--virtual-time-budget` —
each hangs this machine. Delete the harness file when done; it is not part
of the repo.

## Reference

`src/components/diagrams/ConveyorLift.astro` is the worked example — copy
its structure (filter → linework group → moving subject → markers →
annotations group → figcaption) for every new diagram rather than starting
from a blank SVG.
