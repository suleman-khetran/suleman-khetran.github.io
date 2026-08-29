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
