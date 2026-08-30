/**
 * Renders dist/og/default.png — the Open Graph share-card image used by
 * every page's og:image tag — from a small standalone HTML file.
 *
 * DESIGN NOTE (mirrors scripts/build-pdf.mjs, Controller Ruling 10):
 * headless Chromium on this arm64 device hangs forever on any http:// URL
 * and loads only file:// URLs. So this script:
 *
 *   1. Writes a self-contained HTML file (inline CSS, no external assets,
 *      no webfonts — system font stack only) to a temp path.
 *   2. Shells out to the Chromium CLI's own --screenshot flag against
 *      that file:// URL, sized to exactly 1200x630.
 *   3. Deletes the temporary HTML file.
 *
 * This file is standalone tooling, not part of the Astro component tree,
 * so literal colour values are acceptable here — but they are copied
 * directly from the `datasheet` theme's light tokens in
 * src/styles/global.css so the card matches the site:
 *   --ink:            oklch(0.19 0.017 55)
 *   --surface:        oklch(0.97 0.012 85)
 *   --line:           oklch(0.85 0.018 70)
 *   --accent:         oklch(0.52 0.17 40)
 * Chromium 147 (installed on this device) supports oklch() natively, so
 * the values are used as-is rather than pre-converted to hex/rgb.
 */
import { execFile } from 'node:child_process';
import { access, mkdir, rm, writeFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';

const OUTPUT_DIR = resolve('dist/og');
const OUTPUT_PNG = resolve(OUTPUT_DIR, 'default.png');
const TEMP_HTML = resolve(tmpdir(), `og-card-${Date.now()}.html`);

const WIDTH = 1200;
const HEIGHT = 630;

const CHROMIUM_CANDIDATES = [
  process.env.CHROMIUM_PATH,
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter(Boolean);

async function findChromium() {
  for (const candidate of CHROMIUM_CANDIDATES) {
    try {
      await access(candidate, fsConstants.X_OK);
      return candidate;
    } catch {}
  }
  throw new Error(
    `No Chromium binary found. Tried: ${CHROMIUM_CANDIDATES.join(', ')}. ` +
      'Set CHROMIUM_PATH to override.',
  );
}

const NAME = 'Muhammad Suleman Khetran';
const TITLE = 'Automation & Controls Engineer';
const LOCATION = 'Istanbul, Türkiye';

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>OG Card</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: ${WIDTH}px;
    height: ${HEIGHT}px;
    overflow: hidden;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: oklch(0.97 0.012 85);
    color: oklch(0.19 0.017 55);
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 96px 100px;
  }
  .label {
    font-size: 22px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: oklch(0.52 0.17 40);
    font-weight: 600;
    margin-bottom: 28px;
  }
  h1 {
    font-size: 68px;
    font-weight: 700;
    line-height: 1.12;
    margin-bottom: 24px;
    letter-spacing: -0.01em;
  }
  .rule {
    width: 120px;
    height: 3px;
    background: oklch(0.52 0.17 40);
    margin: 8px 0 28px;
  }
  .title {
    font-size: 34px;
    font-weight: 500;
    color: oklch(0.19 0.017 55);
    margin-bottom: 14px;
  }
  .location {
    font-size: 26px;
    color: oklch(0.45 0.023 55);
  }
</style>
</head>
<body>
  <div class="label">Automation &amp; Controls Engineering</div>
  <h1>${NAME}</h1>
  <div class="rule"></div>
  <div class="title">${TITLE}</div>
  <div class="location">${LOCATION}</div>
</body>
</html>
`;

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(TEMP_HTML, html, 'utf8');

  const chromiumPath = await findChromium();

  try {
    await new Promise((resolveExec, rejectExec) => {
      const child = execFile(
        chromiumPath,
        [
          '--headless=new',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          `--window-size=${WIDTH},${HEIGHT}`,
          `--screenshot=${OUTPUT_PNG}`,
          `file://${TEMP_HTML}`,
        ],
        { timeout: 60_000 },
        (error, stdout, stderr) => {
          if (error) {
            const timedOut = error.killed && error.signal;
            rejectExec(
              new Error(
                `Chromium screenshot failed${timedOut ? ' (timed out after 60s)' : ''}: ${error.message}\n${stderr}`,
              ),
            );
            return;
          }
          resolveExec(stdout);
        },
      );
      // Belt-and-suspenders: execFile's `timeout` option only sends
      // SIGTERM; make sure a wedged renderer cannot hang the build.
      child.on('error', rejectExec);
    });
  } finally {
    await rm(TEMP_HTML, { force: true });
  }

  console.log(`OG image written: ${OUTPUT_PNG}`);
}

await main();
