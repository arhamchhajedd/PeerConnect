# Supabase Setup Guide

## Overview

PeerConnect connects to Supabase using `@supabase/supabase-js` and `@supabase/ssr`, following Next.js 16 App Router and `proxy.ts` conventions.

- **Browser client:** `lib/supabase/client.ts` — for Client Components (`"use client"`).
- **Server client:** `lib/supabase/server.ts` — for Server Components, Server Actions, and Route Handlers.
- **Session proxy:** `lib/supabase/proxy.ts` + `proxy.ts` — refreshes expired sessions and validates JWTs cryptographically using `supabase.auth.getClaims()`.
- **Environment validation:** `lib/env.ts` — validates public Supabase variables cleanly without exposing secrets.
- **Database types:** `types/database.ts` — kept in sync with SQL migrations.

## Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Open your Supabase Dashboard → **Project Settings** → **API** and set:
   - `NEXT_PUBLIC_SUPABASE_URL` — your project URL (`https://<project-ref>.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — your project's publishable key (`sb_publishable_...`)
     _(Legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also accepted as a fallback, though the publishable key is recommended.)_

> Never place `service_role` or secret keys in any `NEXT_PUBLIC_*` variable or commit `.env.local`.

## Verifying Connectivity

Start the development server and visit or request:

```
GET http://localhost:3000/api/health/supabase
```

Expected response when connected:

```json
{
  "status": "ok",
  "service": "supabase",
  "checkedAt": "..."
}
```

## SQL Migrations Workflow (Manual Copy/Paste)

- All SQL schema changes, RLS policies, indexes, functions, and triggers live in `supabase/migrations/`.
- Migration files are named sequentially (e.g., `0001_initial_schema.sql`, `0002_add_sessions.sql`).
- Never edit an already-applied migration; create a new sequential migration file instead.
- To apply a migration, open **Supabase Dashboard → SQL Editor**, paste the migration file contents, and run it.
