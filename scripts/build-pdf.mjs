/**
 * Renders dist/resume/index.html to dist/resume.pdf using the system
 * Chromium binary's CLI print-to-pdf flag.
 *
 * DESIGN NOTE (Controller Ruling 10): this deliberately does NOT use
 * Playwright or any local HTTP server. Headless Chromium on this arm64
 * device hangs forever on any http:// URL — verified against the Astro
 * dev server, a bare `python3 -m http.server`, with no proxy env set, and
 * with `--no-proxy-server` / `--proxy-server=direct://`. Only file:// URLs
 * load. So instead:
 *
 *   1. Read the already-built dist/resume/index.html.
 *   2. Write a sibling dist/resume/print.html with absolute asset URLs
 *      rewritten relative to that file (`/_astro/…` -> `../_astro/…`,
 *      `/favicon…` -> `../favicon…`), so the file:// page can still load
 *      its stylesheet and favicon from disk.
 *   3. Shell out to the Chromium CLI's own --print-to-pdf flag (not
 *      Playwright's driver) against that file:// URL.
 *   4. Delete the temporary print.html.
 *
 * Page size and margins are NOT passed as CLI flags — they come from the
 * @page rule in src/styles/print.css, which Chromium's print-to-pdf
 * honors natively.
 */
import { execFile } from 'node:child_process';
import { access, readFile, rm, writeFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { resolve } from 'node:path';

const DIST_RESUME_DIR = resolve('dist/resume');
const SOURCE_HTML = resolve(DIST_RESUME_DIR, 'index.html');
const PRINT_HTML = resolve(DIST_RESUME_DIR, 'print.html');
const OUTPUT_PDF = resolve('dist/resume.pdf');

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

function rewriteAssetUrls(html) {
  return html
    .replaceAll('="/_astro/', '="../_astro/')
    .replaceAll('="/favicon', '="../favicon');
}

async function main() {
  const html = await readFile(SOURCE_HTML, 'utf8');
  await writeFile(PRINT_HTML, rewriteAssetUrls(html), 'utf8');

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
          `--print-to-pdf=${OUTPUT_PDF}`,
          '--no-pdf-header-footer',
          `file://${PRINT_HTML}`,
        ],
        { timeout: 120_000 },
        (error, stdout, stderr) => {
          if (error) {
            const timedOut = error.killed && error.signal;
            rejectExec(
              new Error(
                `Chromium print-to-pdf failed${timedOut ? ' (timed out after 120s)' : ''}: ${error.message}\n${stderr}`,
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
    await rm(PRINT_HTML, { force: true });
  }

  console.log(`PDF written: ${OUTPUT_PDF}`);
}

await main();
