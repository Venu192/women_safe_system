# SafeGuard — Women Safety & Emergency Response

A production-level women safety platform that helps users during emergencies by sending SOS alerts, sharing live location, community reporting of unsafe areas, and providing emergency contact management.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/women-safety run dev` — run the frontend (port 18225)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Demo Credentials

- Admin: `admin@safeguard.app` / `admin123`
- User: `priya@example.com` / `admin123`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, wouter routing, react-leaflet
- API: Express 5 + JWT (jsonwebtoken + bcryptjs)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (zod/v4), drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/db/src/schema/` — Drizzle DB schemas (users, contacts, alerts, reports, locations)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT auth middleware
- `artifacts/api-server/src/lib/jwt.ts` — JWT sign/verify helpers
- `artifacts/women-safety/src/` — React frontend
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — Generated Zod schemas for server validation (do not edit)

## Architecture decisions

- JWT auth: token stored in localStorage ("safeguard_token"), sent as Bearer token on every API request
- Role-based access: USER role for regular users, ADMIN role for admins
- Single live location record per user (upsert on update)
- Community reports are pending by default; admins verify/reject
- OpenAPI-first: all types generated from openapi.yaml — never hand-write API types

## Product

- Home/landing page with feature overview
- Authentication: Register, Login with JWT
- User Dashboard with safety score, stats, quick actions
- SOS Emergency page with dramatic panic button and countdown
- Emergency Contacts management (add/edit/delete)
- Community Reports (submit incidents, view/filter reports)
- Safety Map with live location and incident markers (OpenStreetMap + react-leaflet)
- Profile page
- Admin Dashboard with platform stats, user management, report verification

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After editing openapi.yaml, always run codegen: `pnpm --filter @workspace/api-spec run codegen`
- After DB schema changes, run: `pnpm --filter @workspace/db run push`
- The API server must be rebuilt after route changes: `pnpm --filter @workspace/api-server run build`
- Leaflet CSS must be imported before tailwindcss in index.css
- JWT payload decoded client-side: `JSON.parse(atob(token.split('.')[1]))` — contains id, name, email, role

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
