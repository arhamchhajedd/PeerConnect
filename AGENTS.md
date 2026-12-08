# AGENTS.md — PeerConnect Engineering & Agent Protocol

> **Scope:** Authoritative engineering specification, architecture guide, and mandatory development protocol for **PeerConnect**. Every AI agent and engineer working on this repository MUST read and follow this document before planning, writing, modifying, or reviewing code.

---

## 1. Product Vision & Domain Context

- **Product:** **PeerConnect**
- **One-Line Pitch:** A campus-only platform where students trade skills with each other — you teach what you are good at and learn what you are weak at.
- **The Problem:** Every student has strengths and gaps (e.g., strong at coding, struggling with English; or strong at English, struggling with maths/coding). Paid tutors are expensive, and students rarely know who on their own campus can help.
- **The Solution:** A free, campus-only peer-matching platform that pairs students with complementary skills so they can swap knowledge directly (e.g., Student A teaches English to Student B; Student B teaches Maths to Student A).

---

## 2. Technology Stack & Conventions

| Layer             | Technology                                          | Notes                                                                                                                       |
| ----------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Framework         | Next.js `16.5.1` (App Router)                       | Uses `proxy.ts` (NOT deprecated `middleware.ts`). Always verify APIs in `node_modules/next/dist/docs/`.                     |
| UI Runtime        | React `19.3.1` + TypeScript `5` (`strict: true`)    | Server Components by default; `"use client"` only where interactivity is required.                                          |
| Styling           | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)     | Consistent design tokens, accessible contrast, responsive mobile-first layouts.                                             |
| Backend & Auth    | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) | Pinned exact versions. Public publishable key only in `NEXT_PUBLIC_*`.                                                      |
| Database Workflow | Manual SQL migrations in `supabase/migrations/`     | **Do NOT use Supabase MCP.** All SQL is written as sequential migration files and applied manually via Supabase SQL Editor. |
| Linting           | ESLint `10` + `eslint-config-next`                  | Zero errors and zero warnings before completion.                                                                            |

---

## 3. Repository & Architecture Structure

Keep responsibilities cleanly separated by layer and feature. Before creating a new file, check whether an existing module should be extended.

```text
peerconnect/
├── app/                         # Next.js App Router pages, layouts, metadata, and Route Handlers
│   ├── api/                     # Server-side API Route Handlers (e.g., api/health/supabase/route.ts)
│   ├── layout.tsx               # Root layout, fonts, global metadata
│   └── page.tsx                 # Landing / entry route
├── components/                  # Reusable UI components (ui/ primitives + feature components)
├── hooks/                       # Client-side custom React hooks (UI state only, no business secrets)
├── lib/                         # Core utilities, validation schemas, env config, and service layers
│   ├── env.ts                   # Strictly typed public environment variable validation
│   └── supabase/                # Supabase clients: client.ts, server.ts, proxy.ts
├── services/                    # Domain & business logic (matching, profiles, swaps, sessions)
├── types/                       # Shared TypeScript interfaces & synchronized database.ts types
├── supabase/
│   └── migrations/              # ALL SQL schemas, indexes, RLS policies, functions, and triggers
├── docs/                        # Project documentation (architecture, setup, APIs, decisions)
├── proxy.ts                     # Next.js 16 request proxy for Supabase session refresh
├── .env.example                 # Committed environment template (never commit .env.local)
└── AGENTS.md                    # This file
```

---

## 4. Software Engineering Standards

Our goal is not merely to make features work — it is to ship a **secure, scalable, maintainable, production-ready** application.

### 4.1 Code Quality & Engineering Practices

- Write clean, readable, modular, reusable code following **SOLID**, **DRY**, and **KISS**.
- Avoid overengineering, unnecessary abstractions, and code duplication.
- Enforce strict TypeScript everywhere (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`). **Never use `any`** or `@ts-ignore`/`@ts-nocheck`.
- Keep ESLint (`eslint --max-warnings 0`) and Prettier (`npm run format:check`) clean: complexity `≤ 10`, max nesting depth `≤ 3`, file length `≤ 300` lines, explicit return types on exports, and `logError()` in `lib/logger.ts` instead of direct `console.*` calls.
- Use consistent naming conventions and keep business logic separate from UI components.
- Implement explicit error handling with clear, user-safe messages.
- Remove unused imports, variables, components, and dead code.
- Never sacrifice code quality for speed.

### 4.2 Security & Data Protection

- Apply defense-in-depth across client, API, auth, and database layers.
- **Never** expose `service_role` keys, secret keys, credentials, or internal environment variables to the client (`NEXT_PUBLIC_*` is strictly public).
- Validate and sanitize **all** user inputs on the server side; never rely on client-side validation alone.
- On the server (`proxy.ts`, Server Components, Server Actions, Route Handlers), always verify authentication with `supabase.auth.getClaims()` or `supabase.auth.getUser()` — **never trust `getSession()` on the server**.
- Never use user-editable `user_metadata` for authorization decisions.
- Enforce database-level **Row Level Security (RLS)** on every table in exposed schemas (`public`).
- Follow the principle of least privilege: use `TO authenticated` / `TO anon` with explicit ownership predicates in `USING` and `WITH CHECK` (never deprecated `auth.role()`, and never `TO authenticated` alone on user-owned data).
- Prefer `SECURITY INVOKER` functions and `WITH (security_invoker = true)` views.
- Protect against SQL injection, XSS, CSRF, SSRF, IDOR/BOLA, and abuse; apply rate limiting to sensitive endpoints.
- Secure file uploads, sessions, cookies, and user data. Never bypass security checks to make something work.

### 4.3 Database & Supabase Standards

- **No Supabase MCP:** Write all SQL cleanly into migration files for manual execution in the Supabase SQL Editor.
- Store **all** SQL files (tables, constraints, indexes, RLS policies, functions, triggers) exclusively under `supabase/migrations/`. Never scatter `.sql` files elsewhere.
- Use sequential, descriptive filenames: `0001_initial_schema.sql`, `0002_add_skill_matching.sql`, etc.
- **Never modify an already-applied migration** to introduce new changes; always create a new sequential migration.
- Design normalized schemas with proper foreign keys, unique constraints, `CHECK` constraints, `NOT NULL` constraints, and indexes aligned with query patterns.
- Keep [types/database.ts](types/database.ts) strictly synchronized with every migration.
- Never make undocumented manual database changes.

### 4.4 Real Data Only — No Fake Implementations

- **Never** use dummy data, hardcoded statistics, fake records, fabricated user counts, or simulated API responses in production code.
- Connect every UI element, button, form, and dashboard metric to real backend/database operations.
- Do not render buttons, links, or forms that look functional but do nothing.
- If a backend capability or external integration is unavailable, report the limitation clearly instead of mocking it.
- Keep any development/testing seed scripts strictly isolated from production code.

### 4.5 UI/UX, Accessibility & Responsive Design

- Build clean, modern, intuitive, consistent interfaces prioritizing usability and accessibility over unnecessary visual clutter.
- Maintain a cohesive design system (reusable color tokens, typography scale, spacing, borders, and primitives).
- Ensure full responsiveness across mobile, tablet, laptop, and desktop with zero layout shifts or overflow bugs.
- Follow WCAG accessibility standards: semantic HTML, proper heading hierarchy, keyboard navigation, accessible form labels, ARIA attributes where appropriate, and sufficient color contrast.
- Implement complete UI states for every async or interactive flow: **loading**, **empty**, **success**, **error**, and **disabled**.

### 4.6 SEO, AEO & GEO Optimization

- **SEO:** Semantic HTML, unique `<title>` and meta descriptions per route, canonical URLs, `app/sitemap.ts`, `app/robots.ts`, Open Graph & Twitter metadata, Schema.org JSON-LD structured data, optimized images and Core Web Vitals, clean URLs, and `noindex` on private/authenticated routes.
- **AEO (Answer Engine Optimization):** Clear, direct explanations, structured headings, concise FAQs on public pages, and accurate structured data.
- **GEO (Generative Engine Optimization):** Authoritative, original, factually consistent product/entity copy and strong internal linking on public crawlable pages.
- Never use deceptive structured data, hidden text, or keyword stuffing.

### 4.7 Performance & Scalability

- Optimize queries, select only required columns, eliminate N+1 queries, and paginate list endpoints.
- Minimize unnecessary client-side JavaScript; keep data fetching in Server Components where possible and lazy-load heavy client modules only when justified.
- Avoid memory leaks, unbounded queries, and premature optimization without measurable justification.

### 4.8 Error Handling, Logging & Monitoring

- Centralize error handling and return consistent, predictable API error shapes.
- Never leak stack traces, raw Postgres/PostgREST errors, or internal details to end users.
- Use structured server-side logging for critical events and failures without logging secrets, tokens, or PII.
- Maintain health check endpoints (e.g., `/api/health/supabase`) for observability.

### 4.9 Testing & Verification

- Write unit, integration, and end-to-end tests for critical business logic (especially matching logic, auth/authz boundaries, server validation, and API handlers).
- Cover edge cases and failure paths.
- Never weaken or delete tests just to make a build pass.
- Never claim work is complete without running verification checks and honestly reporting any blockers.

### 4.10 Documentation, Dependencies & Git Hygiene

- Keep project documentation organized inside `docs/` and keep `README.md` current with setup and development instructions.
- Document architecture decisions, environment variables, database schema, and API contracts as they evolve.
- Pin exact versions for security-sensitive packages (`@supabase/supabase-js`, `@supabase/ssr`) and avoid redundant or unvetted dependencies.
- Keep `.env.example` updated whenever environment variables change; never commit `.env.local` or secrets.
- Make focused, reviewable changes without touching unrelated files or silently removing existing functionality.

---

## 5. Mandatory Development Workflow

### Phase 1 — Before Writing Code

1. Inspect the existing repository structure, dependencies, configs, and relevant files.
2. Check `node_modules/next/dist/docs/` for Next.js 16 APIs and deprecations before implementing Next.js features.
3. Understand the full requirement and identify security, RLS, performance, and compatibility implications.
4. Provide a concise summary of understanding, affected files/modules, and implementation plan.
5. Wait for user approval before executing significant architectural changes or destructive operations.

### Phase 2 — During Implementation

1. Follow the established layered architecture and strict TypeScript conventions.
2. Build in small, logical, testable increments.
3. Reuse existing utilities, clients, and UI primitives before creating new ones.
4. Keep database migrations, TypeScript types, backend handlers, UI components, and `docs/` in sync.

### Phase 3 — After Implementation (Verification Gate)

1. Run TypeScript typechecking (`npx tsc --noEmit`).
2. Run linting (`npm run lint`).
3. Run automated tests for affected functionality.
4. Verify the production build (`npm run build`).
5. Review security, authorization, RLS policies, and input validation.
6. Confirm responsive UI behavior and full UI states (loading/empty/error/success).
7. Confirm zero fake/mock data in production paths.
8. Review diffs for dead code or regressions and report any unresolved issues honestly.

---

## 6. Non-Negotiable Rules

- Never guess the existing architecture — inspect it first.
- Never blindly rewrite working code.
- Never introduce fake functionality or mock production data.
- Never bypass security, RLS, or OS/access controls to fix an error.
- Never ignore TypeScript, lint, test, or build errors.
- Never create unnecessary files, duplicate modules, or unneeded dependencies.
- Never use Supabase MCP — keep all SQL in `supabase/migrations/` for manual application.
- Never make silent assumptions when requirements are ambiguous — ask for clarification.
- Never claim a task is complete without verification.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
