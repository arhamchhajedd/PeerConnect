# Security Policy — PeerConnect

PeerConnect is designed with **defense-in-depth** across the browser, Next.js App Router server layer, Supabase Auth, PostgreSQL Row Level Security (RLS), and Supabase Storage.

---

## 1. Supported Versions

| Version / Branch | Supported | Notes                                             |
| ---------------- | --------- | ------------------------------------------------- |
| `main`           | Yes       | Active production and hackathon submission branch |

---

## 2. Reporting a Vulnerability

If you discover a security vulnerability in PeerConnect, please report it responsibly instead of opening a public GitHub issue:

1. **Contact:** Reach out directly to the repository maintainer (**Arham Chhajed**) via GitHub (`@arhamchhajedd`) or private security advisory on the repository's **Security → Advisories** tab.
2. **Include in your report:**
   - Affected route, Server Action, API endpoint, or SQL migration/RPC.
   - Clear reproduction steps or proof-of-concept request (without exploiting other users' data).
   - Potential security impact (e.g., unauthorized read/write, RLS bypass, XSS, CSRF, PII exposure).
3. **Response target:** Initial acknowledgment within **48 hours**, triage and remediation plan within **7 days**.

---

## 3. Security Architecture & Controls

### 3.1 Authentication & Session Verification

- **Server-side verification only:** `proxy.ts` (`lib/supabase/proxy.ts`) refreshes Supabase Auth cookies and cryptographically verifies JWTs with `supabase.auth.getClaims()`. Server Components, Server Actions, and Route Handlers verify identity with `supabase.auth.getUser()`. **`getSession()` is never trusted on the server.**
- **PKCE Auth Flow:** Email confirmation and OAuth/callback flows use `app/auth/callback/route.ts` with `exchangeCodeForSession(code)` and strict redirect sanitization (`sanitizeRedirectPath`) to prevent open redirects.
- **Route Guards:** Unauthenticated requests to `/dashboard`, `/onboarding`, `/profile`, `/swaps`, `/messages`, and `/students/*` are redirected to `/login?next=<path>`. Unauthenticated requests to `/api/peers` and `/api/swaps/[id]/messages` return `401 Unauthorized`.
- **Optional Campus Domain Restriction:** Server-side `ALLOWED_CAMPUS_DOMAINS` can restrict registrations to verified college email domains.

### 3.2 Database Row Level Security (RLS) & RPC-Only Writes

- Every table in `public` (`profiles`, `user_skills`, `swap_requests`, `swap_messages`, `swap_reviews`) has **Row Level Security enabled** with explicit `TO authenticated` policies and `auth.uid()` ownership checks.
- **Hardened Writes (`supabase/migrations/0014_harden_swap_table_writes.sql`):** Direct `INSERT`, `UPDATE`, and `DELETE` table privileges on `swap_requests` and `swap_reviews` are **revoked** from `anon` and `authenticated`. All state transitions and creations must go through validated Postgres RPCs:
  - `create_swap_request` — enforces self-swap block, 5 requests/24h cap, max pending/active limits, and skill ownership.
  - `respond_to_swap_request` — enforces valid participant role and allowed status transitions (`pending` → `accepted` / `declined` / `cancelled`).
  - `complete_swap_with_review` — atomically marks an accepted swap `completed` and records a validated 1–5 star review.
- **Accepted-Only Messaging (`0011_swap_messages.sql`):** `swap_messages` RLS policies permit `SELECT` and `INSERT` **only** when the caller is a participant of a swap whose status is `accepted` or `completed`.
- **Zero PII on Public Profiles (`0012_student_public_profile_rpc.sql`):** `get_student_public_profile` returns only campus-safe fields (display name, campus, department, year, bio, avatar, banner, skills, average rating, reviews) — never email, phone, DOB, street address, or student ID card path.

### 3.3 Storage Security

- **`student-id-cards` (Private Bucket):** Configured with `public = false` (`0003_structured_address_dob_and_id_card.sql`). Only the owning student can upload/read their own ID card path under `${auth.uid()}/...`. Strict MIME (`image/jpeg`, `image/png`, `image/webp`) and `5 MB` size validation are enforced on both server and storage layers.
- **`avatars` (Public Read, Owner-Only Write):** (`0008_profile_avatars.sql`) Public read for avatar rendering; `INSERT`/`UPDATE`/`DELETE` restricted to `${auth.uid()}/...`.

### 3.4 HTTP Security Headers (`next.config.ts`)

Applied globally to `/(.*)`:

- `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'unsafe-inline' (no 'unsafe-eval' in production); style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.supabase.co; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

### 3.5 Secrets & Dependency Hygiene

- **No secret keys in client or repo:** Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are exposed to the browser. `service_role` keys are never used in the Next.js codebase.
- **Gitignore enforcement:** `.env*` (except `.env.example`) is ignored by `.gitignore`.
- **Dependency pinning & audit:** `@supabase/supabase-js` (`2.120.0`) and `@supabase/ssr` (`0.12.7`) are pinned to exact versions; `npm audit` reports `0` vulnerabilities.
- **Safe Error Handling:** API routes and error boundaries (`app/error.tsx`, `app/global-error.tsx`) never expose stack traces, raw Postgres/PostgREST errors, or internal schema hints to end users.

---

## 4. Known Security Limitations & Planned Hardening

- **Application-level rate limiting (`SEC-03`):** While swap creation is capped at 5/day in Postgres, auth actions, `/api/peers`, and message sending do not yet have a distributed IP/user rate limiter (e.g., Upstash Ratelimit). Planned for post-hackathon production rollout.
- **Manual ID card verification:** Student ID cards are stored privately, but an institutional admin verification queue is not yet built.
