/**
 * Motion fallback — only runs work a browser actually needs.
 *
 * `motion.css` is the primary system: native `animation-timeline: view()`
 * scroll-driven CSS animations, no JS involved. This module does two
 * narrow things CSS can't do alone:
 *
 * 1. On a browser WITHOUT `animation-timeline: view()` support (Firefox,
 *    at time of writing) it adds `.motion-fallback` to <html> and drives
 *    `.reveal-on-enter` / `.stagger` children with an IntersectionObserver
 *    instead, toggling `.is-visible` — see the `.motion-fallback` rules in
 *    motion.css. It never touches a browser that already has native
 *    support, so CSS and JS never animate the same element twice.
 * 2. `.count-up[data-count-to]` elements: pure text interpolation isn't
 *    something CSS can do, so counting is always JS-driven, gated on
 *    visibility and skipped entirely under reduced-motion (the element's
 *    resting text is already the real final value, so a no-JS visit or a
 *    crawler always sees the correct number).
 *
 * Idempotent: safe to import more than once (e.g. from more than one
 * island) — `data-motion-bound` marks elements already wired up, and a
 * module-level flag prevents the whole script from running its setup
 * twice on the same page.
 */

let initialised = false;

function initMotion(): void {
  if (initialised) return;
  initialised = true;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsScrollTimeline =
    typeof CSS !== 'undefined' && !!CSS.supports?.('animation-timeline: view()');

  // 1. Reveal fallback — only for browsers without native scroll timelines.
  if (!reduced && !supportsScrollTimeline) {
    document.documentElement.classList.add('motion-fallback');

    const targets = document.querySelectorAll<HTMLElement>(
      '.reveal-on-enter, .reveal-on-enter--left, .reveal-on-enter--right'
    );

    if (targets.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
      );

      targets.forEach((el) => {
        if (el.dataset.motionBound) return;
        el.dataset.motionBound = 'true';
        io.observe(el);
      });
    } else {
      // No IntersectionObserver at all — show everything, don't gate on JS.
      targets.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // 2. Count-up numerals — always JS-driven, always gated on visibility.
  const counters = document.querySelectorAll<HTMLElement>('.count-up[data-count-to]');
  if (counters.length && !reduced) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          if (el.dataset.motionBound) continue;
          el.dataset.motionBound = 'true';
          runCountUp(el);
        }
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => io.observe(el));
  }
}

function runCountUp(el: HTMLElement): void {
  const target = Number(el.dataset.countTo);
  if (!Number.isFinite(target)) return;

  const prefix = el.dataset.countPrefix ?? '';
  const suffix = el.dataset.countSuffix ?? '';
  const duration = 900;
  const start = performance.now();

  function frame(now: number): void {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out-cubic
    const value = Math.round(target * eased);
    el.textContent = `${prefix}${value}${suffix}`;
    if (t < 1) requestAnimationFrame(frame);
    else el.textContent = `${prefix}${target}${suffix}`;
  }

  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMotion, { once: true });
} else {
  initMotion();
}
