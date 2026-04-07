# CPU Store Monorepo

Vue frontend + NestJS backend for a CPU selling website.

## Workspace Structure

- `packages/frontend`: Vue 3 + Vite + Pinia + Tailwind
- `packages/backend`: NestJS + Prisma + PostgreSQL

## Quick Start

1. Install dependencies:
   - `npm install`
2. Copy env templates:
   - root: `.env.example` -> `.env`
   - backend: `packages/backend/.env.example` -> `packages/backend/.env`
   - frontend: `packages/frontend/.env.example` -> `packages/frontend/.env`
3. Generate Prisma client:
   - `npm run db:generate`
4. Start both apps:
   - `npm run dev`

## Scripts

- `npm run dev`: run backend + frontend
- `npm run build`: build backend + frontend
- `npm run typecheck`: type check frontend and compile backend
- `npm run db:generate`: generate Prisma client
- `npm run db:migrate`: run Prisma migration in backend
- `npm run db:seed`: seed product data
- `npm run db:seed:bulk`: generate larger product catalog (default 36 products)

Admin dashboard:

- Route: `/admin`
- Backend admin endpoints: `/api/admin/products`
- Configure admin access with `ADMIN_EMAILS` and `VITE_ADMIN_EMAILS` (comma-separated emails)

Bulk seed options:

- `npm run db:seed:bulk`: seed 36 generated products
- `npm run db:seed:bulk -- 60`: seed 60 generated products

## Implemented Slices

- Slice 1 foundation: monorepo scripts, frontend shell, backend baseline modules, Prisma schema.
- Slice 2 started: auth module and products read endpoints.
