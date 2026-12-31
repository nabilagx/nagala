# NAGALA Platform

The new NAGALA Education learning platform, built from scratch.

## Stack
- Next.js App Router + TypeScript
- React
- Tailwind CSS v4
- Supabase Auth + PostgreSQL (integration is the next milestone)
- PWA foundations; IndexedDB question packages will be implemented with the practice engine

## Local development
1. Install Node.js LTS.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local` and fill in Supabase values when integration is enabled.
4. Start the dev server: `npm run dev`
5. Open http://localhost:3000

## Project principles
- Public catalog pages do not require sign-in.
- Only two application roles: admin and student.
- Admin authorization must be server-side and backed by an allowlist/authoritative role source.
- Never expose Supabase secret/service-role keys in browser code.
- Every exposed database table must have Row Level Security (RLS).
- Light and dark themes are both first-class.
- Authenticated and personal data must never enter shared public caches.

## Brand tokens
- White: #FFFFFF
- Ink: #171717
- Maroon: #93372A
- Terracotta: #C76B45
- Gold: #D8B66A
- Dark surface: #151515

## Current milestone
Phase 1 — repository foundation and responsive visual shell.
