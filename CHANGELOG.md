# Changelog — PeerConnect

All notable changes to **PeerConnect** are documented in this file.  
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Changed

- **Code Quality & Modularization Pass (`quality/final-pass`):**
  - Extracted server-side domain services into `services/` (`auth-context.ts`, `peers.ts`, `profile.ts`, `swaps.ts`) and shared domain contracts into `types/domain.ts`, keeping route handlers, Server Actions, and Server Components thin.
  - Split oversized pages and feature components (`app/page.tsx`, `onboarding-wizard.tsx`, `peer-discovery-board.tsx`, `profile-view.tsx`, `avatar-editor-modal.tsx`, `public-profile-view.tsx`, `messages-workspace.tsx`, `swaps-board.tsx`, `request-swap-modal.tsx`) into cohesive UI sub-components and custom hooks (`hooks/`).
  - Centralized shared validation (`lib/validation/common.ts`, `onboarding-fields.ts`), identity formatting (`lib/profile/identity.ts`), avatar cropping (`lib/profile/avatar-crop.ts`), peer feed helpers (`lib/skills/peer-feed.ts`), and structured error logging (`lib/logger.ts`).
  - Enabled `noUncheckedIndexedAccess` and `noImplicitOverride` in `tsconfig.json`; enforced strict ESLint complexity/size/type rules (`eslint --max-warnings 0`), Prettier formatting (`.prettierrc.json`), Husky + `lint-staged` pre-commit checks, and `npm run validate` in CI.
  - Expanded unit test coverage from 15 tests (3 suites) to 20 tests (4 suites).

### Removed

- Removed dead unused exports (`ALLOWED_ID_CARD_MIME_TYPES`, unreferenced internal helpers) and eliminated duplicated gender pill, avatar/skill, and error-logging boilerplate.

### Planned

- Weighted reciprocal match scoring ("Mutual Match %") on the discovery board.
- Built-in session scheduling & `.ics` calendar invites inside accepted swap chat windows.
- Application-level distributed rate limiting (`SEC-03`) for auth, `/api/peers`, and messaging.
- Authenticated Playwright E2E test suite covering two-student workflows.

---

## [0.1.0] — 2026-12-08 (Hackathon MVP Release)

### Added — Core Platform & User Flows

- **Public Landing Page & SEO (`app/page.tsx`, `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`):**
  - Gen-Z EdTech Outlined Sticker + Pastel Color-Block UI built with Tailwind CSS 4 and `Plus Jakarta Sans` / `Geist Mono`.
  - Schema.org `WebApplication` + `FAQPage` JSON-LD structured data, canonical URLs, Open Graph, and Twitter metadata.
  - Dynamic `1200x630` social preview cards via `app/opengraph-image.tsx` and `app/twitter-image.tsx` (`next/og`).
  - Branded error and 404 boundaries (`app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`).
- **Authentication & Route Protection (`proxy.ts`, `lib/supabase/proxy.ts`, `app/auth/`, `app/login/`, `app/signup/`):**
  - Email + password signup and login with Supabase Auth PKCE callback (`/auth/callback`).
  - Cryptographic JWT verification via `supabase.auth.getClaims()` in `proxy.ts` and `supabase.auth.getUser()` on server routes/actions.
  - Optional server-side campus email domain allowlist (`ALLOWED_CAMPUS_DOMAINS`).
  - Open-redirect protection via `sanitizeRedirectPath`.
- **3-Step Guided Onboarding (`app/onboarding/`, `components/onboarding/onboarding-wizard.tsx`):**
  - Step 1: Personal details, gender, DOB (13+ check), phone, and structured Indian address with accessible `StickerSelect`.
  - Step 2: College details, department, academic year, bio, and private student ID card upload (`≤5 MB`, JPG/PNG/WebP).
  - Step 3: Skills Studio (`teach` & `learn` skills with automatic category inference).
- **Dual-Mode Peer Discovery Dashboard (`app/dashboard/`, `app/api/peers/route.ts`, `components/dashboard/peer-discovery-board.tsx`):**
  - Instant **Learning Mode ⇄ Teaching Mode** toggle with smart-match sorting.
  - Keyword search, 8 skill category pills, `All campuses / My campus` scope toggle, and infinite scroll pagination.
  - Gender safety preferences (`Everyone`, `Female only`, `Male only`) enforced inside `list_campus_peers` RPC.
- **Swap Requests, Real-Time Chat & 5-Star Reviews (`app/swaps/`, `app/messages/`, `app/students/[id]/`):**
  - Strict multi-select skill request modal with optional cover letter (`≤600` chars) and DB-enforced **5 swap requests/24h cap**.
  - Split-pane real-time messaging workspace (`/messages`) powered by Supabase Realtime, gated by RLS to `accepted` and `completed` swaps only.
  - Completion workflow with 1–5 star rating + short review (`CompleteReviewModal`), displayed with average ratings on public campus profiles (`/students/[id]`) with zero PII exposure.
- **Personal Profile Studio (`app/profile/`, `components/profile/`):**
  - Interactive client-side drag/zoom Avatar Cropper (`512x512` Canvas export to `avatars` bucket).
  - Customizable pastel gradient banner themes + Shuffle button, full profile/skills editor, and received reviews tab.
  - Clean `DashboardHeader` navigation (`Logo` | `Home`, `Swaps` badge, `Messages` | Avatar dropdown with `Profile` & `Log out`).

### Added — Database Migrations (`supabase/migrations/0001` → `0014`)

- `0001_initial_profiles.sql` — `profiles` table, auth signup trigger, `updated_at` trigger, owner-only RLS.
- `0002_onboarding_and_skills.sql` — onboarding fields & `user_skills` table with unique normalized constraints.
- `0003_structured_address_dob_and_id_card.sql` — DOB, phone, structured address, and private `student-id-cards` storage bucket.
- `0004_skill_categories_and_peer_feed.sql` — skill categories and initial `list_campus_peers` RPC.
- `0005_deduplicate_campus_peers_rpc.sql` — deduplicated one-row-per-student peer feed RPC.
- `0006_profile_banner_theme.sql` — validated pastel banner themes.
- `0007_peer_feed_scope_and_self_guard.sql` — `campus`/`all` scope parameter and self-exclusion guard.
- `0008_profile_avatars.sql` — `avatar_url` and public `avatars` bucket with owner-only write policies.
- `0009_gender_and_peer_preferences.sql` — `gender` and `preferred_peer_gender` server-side filtering.
- `0010_swap_requests_and_limits.sql` — `swap_requests` table, 5/24h cap, `create_swap_request`, and `respond_to_swap_request` RPCs.
- `0011_swap_messages.sql` — `swap_messages` table, accepted/completed-only RLS, and `supabase_realtime` publication.
- `0012_student_public_profile_rpc.sql` — zero-PII `get_student_public_profile` RPC.
- `0013_swap_reviews_and_ratings.sql` — `swap_reviews` table, `complete_swap_with_review` RPC, and public profile rating aggregates.
- `0014_harden_swap_table_writes.sql` — revoked direct `INSERT`/`UPDATE`/`DELETE` on `swap_requests` and `swap_reviews` to enforce RPC-only writes.

### Added — Security, Performance, Testing, CI & Documentation

- **HTTP Security Headers (`next.config.ts`):** `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (verified 0 CSP violations in live Chrome).
- **Image Optimization:** Configured `images.remotePatterns` for Supabase Storage and migrated remote avatar `<img>` tags to `next/image`.
- **WCAG 2.1 AA Contrast Fixes:** Updated lavender/coral text pairings to `text-ink` (`6.77:1` and `5.88:1`) and darkened `--lavender-deep` to `#6d28d9` (`7.61:1`).
- **Automated Testing & CI:** 15 unit tests (`90.17%` line coverage), 18 live HTTP integration/security boundary tests, `test:coverage` script, and `.github/workflows/ci.yml`.
- **Full Documentation Suite:** Root governance docs (`README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `DISCLOSURE.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `LICENSE`) and comprehensive `/docs/` guides.

### Fixed

- Eliminated duplicate React keys on `/dashboard` via SQL deduplication (`0005`) and defensive `normalizeCampusPeers`.
- Fixed hydration-safe deterministic date formatting via `lib/format/date.ts`.
- Removed internal migration error hints from `GET /api/peers` 500 responses (`SEC-02`).
- Removed unused `create-next-app` starter SVGs from `public/`.
