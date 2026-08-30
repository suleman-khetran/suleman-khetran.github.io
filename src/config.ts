/**
 * Build-time theme selection.
 *
 * Theme selection is a BUILD-TIME constant, not a runtime toggle — the site
 * ships zero client-side JavaScript on every route except /search/, so a JS
 * theme switcher is out of scope. Switching themes is a one-line edit here;
 * `src/layouts/Base.astro` stamps the value onto the root element as
 * `data-theme`, and `src/styles/global.css` defines both palettes keyed off
 * that attribute.
 *
 * - 'datasheet'   — precision engineering documentation. Light-first. (default)
 * - 'controlroom' — dark HMI screen. Dark-first.
 */
export const THEME: 'datasheet' | 'controlroom' = 'datasheet';
