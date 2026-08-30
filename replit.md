# Muhammad Suleman — Automation & Controls Portfolio

A single-page personal portfolio presenting Muhammad Suleman's industrial automation, controls engineering, commissioning, robotics, safety, motion control, and industrial software work.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/automation-controls-portfolio/src/App.tsx` — portfolio content, navigation, interactions, and the CV download action
- `artifacts/automation-controls-portfolio/src/index.css` — visual system, responsive rules, grid texture, motion, and reduced-motion handling
- `artifacts/automation-controls-portfolio` — deployable React/Vite website artifact

## Architecture decisions

- The portfolio is frontend-only because the experience is a personal profile rather than a data-management product.
- Verified CV facts are kept in the page source so the story stays editable without introducing a CMS or invented backend content.
- The page uses plain-English factory outcomes alongside technical terms so recruiters, engineering managers, and controls specialists can all scan it quickly.

## Product

The site gives visitors an immediate professional thesis, a systems walkthrough from electrical intent to commissioned motion, a verified career timeline, grouped technical capabilities, a project/engineering narrative, and a personal persona section. Navigation, mobile menu behavior, contact actions, and the CV download are client-side and functional.

## User preferences

- Make the profile easy to understand at first glance and memorable without hard structure.
- Present SIL safety, electrical schematics, P&IDs, Factory 4.0, CoDeSys, motion control, servo motors, AGVs, and image processing through their practical industrial meaning.
- Include both a professional persona and a personal persona.

## Gotchas

- Keep professional history, dates, locations, certifications, and metrics grounded in the supplied CVs; do not invent missing details.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
