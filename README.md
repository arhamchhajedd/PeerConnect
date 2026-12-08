# PeerConnect

**A free, campus-only peer skill-swapping platform where students teach what they are strong at and learn what they struggle with.**

[![CI](https://github.com/arhamchhajedd/PeerConnect/actions/workflows/ci.yml/badge.svg)](https://github.com/arhamchhajedd/PeerConnect/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20Realtime-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

## 1. Problem Statement

Every college student has academic and practical strengths alongside real gaps—for example, being strong at coding while struggling with English communication, or excelling at UI design while needing help with mathematics.

- **Paid tutors and coaching classes are expensive** and out of reach for most students.
- **Campus talent is invisible:** students rarely know who in their own college or peer network already knows the exact skill they need help with—and wants to learn what they can teach.
- **Unstructured group chats are noisy and unsafe** for coordinating serious 1-on-1 peer study sessions.

---

## 2. Chosen Vertical: Campus Environment

**Vertical:** **Campus & Industries — Campus Environment** _(student utilities, academic assistance, career development)_

PeerConnect directly improves campus ecosystems by turning a university's existing student body into a self-sustaining, zero-cost peer learning network covering academics, coding, languages, design, and career prep.

---

## 3. Solution Overview

PeerConnect pairs students with complementary skills so they can trade knowledge directly—100% free, with no money changing hands:

1. **Onboard once:** Students sign up, complete a guided 3-step profile (personal info, college details + private student ID card upload, and skills they teach/learn).
2. **Discover peers in dual mode:** Toggle between **Learning Mode** (find peers who teach what you want to learn) and **Teaching Mode** (find peers who want to learn what you teach), with search, category filters, campus scope, and gender safety preferences.
3. **Request structured swaps:** Send up to **5 swap requests per day** using strict multi-select skills from both profiles plus an optional cover letter (up to 600 characters).
4. **Chat only after acceptance:** Real-time conversation windows unlock strictly after a swap request is accepted—preventing unsolicited DMs.
5. **Complete & rate:** When a swap finishes, students mark it complete and submit a **1–5 star rating and review** that updates the peer's public campus profile.

---

## 4. Key Features

- **Reciprocal Skill Matching & Dual-Mode Dashboard:** Switch seamlessly between _Learning Mode_ and _Teaching Mode_ with smart-match sorting, keyword search, skill category pills, and infinite scroll pagination.
- **Same-Campus & All-Campus Discovery:** Filter peers strictly within your own campus or broaden discovery across all campuses.
- **Gender Safety Preferences:** Students can choose who appears in their discovery feed (`Everyone`, `Female only`, or `Male only`), enforced server-side in Postgres RPCs.
- **Daily Swap Limit & Structured Requests:** Database-enforced **5 swap requests/day cap** with strict multi-select skill picking (no arbitrary free-text injection) and an optional cover letter (≤600 chars).
- **Accepted-Only Real-Time Chat:** Split-pane messaging workspace powered by Supabase Realtime, gated by Postgres Row Level Security so only participants of an `accepted` or `completed` swap can read or send messages.
- **5-Star Reviews & Public Campus Profiles:** Verified peer profiles display average star ratings, review counts, skills taught/learned, and full written reviews without exposing private PII (email, phone, DOB, street address, or student ID card).
- **Profile Studio & Avatar Cropper:** Interactive client-side drag/zoom avatar cropper (exports 512×512 PNG/JPEG/WebP ≤5 MB to Supabase Storage) and customizable pastel profile banner themes.

---

## 5. Approach and Architecture

PeerConnect uses Next.js 16 App Router Server Components for initial authenticated data loading, Server Actions for validated mutations, and Supabase Postgres with Row Level Security (RLS) + `SECURITY DEFINER` RPCs as the authoritative security boundary.

```mermaid
flowchart LR
  B["Browser (React 19 + Tailwind CSS 4)"] --> P["Next.js 16 proxy.ts\n(JWT Claims & Route Guards)"]
  P --> A["App Router Pages,\nServer Actions & API Routes"]
  A --> AUTH["Supabase Auth\n(PKCE + SSR Cookies)"]
  A --> DB["Supabase Postgres\n(RLS Policies + RPCs)"]
  A --> ST["Supabase Storage\n(public avatars, private student-id-cards)"]
  B <--> RT["Supabase Realtime\n(Accepted Swap Messages)"]
  RT --> DB
```

### Database Security: RLS & RPC-Only Writes (`0014_harden_swap_table_writes.sql`)

- Every exposed table in `public` (`profiles`, `user_skills`, `swap_requests`, `swap_messages`, `swap_reviews`) enforces strict Row Level Security using `TO authenticated` and explicit `auth.uid()` ownership checks.
- In migration `0014_harden_swap_table_writes.sql`, direct `INSERT`, `UPDATE`, and `DELETE` privileges on `swap_requests` and `swap_reviews` are **revoked** from `authenticated` and `anon`. All mutations must flow through validated Postgres RPCs (`create_swap_request`, `respond_to_swap_request`, `complete_swap_with_review`), preventing clients from bypassing the 5/day swap limit, spoofing swap states, or fabricating reviews.
- Public student profiles are served exclusively via `get_student_public_profile`, which returns only non-PII fields and aggregated review ratings.

---

## 6. Tech Stack

| Layer             | Technology                                                                       |
| ----------------- | -------------------------------------------------------------------------------- |
| Framework         | Next.js `16.5.1` (App Router, `proxy.ts`, Turbopack)                             |
| UI & Language     | React `19.3.1`, TypeScript `5` (`strict: true`)                                  |
| Styling & Icons   | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react`                  |
| Backend & Auth    | Supabase (`@supabase/supabase-js@2.120.0`, `@supabase/ssr@0.12.7`)               |
| Database          | PostgreSQL with RLS, RPC functions, triggers, and Realtime                       |
| Storage           | Supabase Storage (`avatars` public bucket, `student-id-cards` private bucket)    |
| Testing & Linting | Node.js built-in test runner (`node --test`), ESLint `10` (`eslint-config-next`) |

---

## 7. Project Structure

```text
peerconnect/
├── app/
│   ├── api/                     # /api/health/supabase, /api/peers, /api/swaps/[id]/messages
│   ├── auth/                    # Server Actions (sign in/up/out) & PKCE /auth/callback
│   ├── dashboard/               # Dual-mode peer discovery dashboard
│   ├── login/ & signup/         # Authentication routes
│   ├── messages/                # Split-pane realtime messaging workspace
│   ├── onboarding/              # 3-step guided student onboarding
│   ├── profile/                 # Personal profile, avatar cropper & received reviews
│   ├── students/[id]/           # Public campus student profile & ratings
│   ├── swaps/                   # Incoming/outgoing swap requests & completion reviews
│   ├── opengraph-image.tsx      # Dynamic 1200x630 Open Graph / Twitter preview card
│   ├── robots.ts & sitemap.ts   # SEO crawl rules and XML sitemap
│   └── error.tsx / not-found.tsx / global-error.tsx
├── components/                  # Feature & reusable UI sticker components (landing, onboarding, dashboard, profile, swaps, messages)
├── hooks/                       # Custom React hooks for wizard, peer discovery, avatar cropping, skills & realtime chat
├── lib/                         # Env validation, logger, Supabase clients, validators, formatters, profile & skill helpers
├── services/                    # Server-side domain services (auth-context, peers, profile, swaps)
├── supabase/migrations/         # Sequential SQL migrations (0001 to 0014)
├── tests/                       # Unit tests (tests/unit) & HTTP integration tests (tests/integration)
├── types/                       # Synchronized Supabase schema types (database.ts) & shared domain contracts (domain.ts)
├── docs/                        # Architecture, API, setup, security, testing & quality guides
└── proxy.ts                     # Next.js 16 request proxy for Supabase session refresh
```

---

## 8. Getting Started

### Prerequisites

- **Node.js `22+`** (project developed and tested on Node `22`/`24`) and `npm`
- A free [Supabase](https://supabase.com/) project

### Setup Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/arhamchhajedd/PeerConnect.git
   cd PeerConnect
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in `.env.local` (never commit `.env.local`).
4. **Apply database migrations in order (`0001` → `0014`):**
   Open your Supabase Dashboard → **SQL Editor**, and run each file in `supabase/migrations/` sequentially:
   - `0001_initial_profiles.sql`
   - `0002_onboarding_and_skills.sql`
   - `0003_structured_address_dob_and_id_card.sql`
   - `0004_skill_categories_and_peer_feed.sql`
   - `0005_deduplicate_campus_peers_rpc.sql`
   - `0006_profile_banner_theme.sql`
   - `0007_peer_feed_scope_and_self_guard.sql`
   - `0008_profile_avatars.sql`
   - `0009_gender_and_peer_preferences.sql`
   - `0010_swap_requests_and_limits.sql`
   - `0011_swap_messages.sql`
   - `0012_student_public_profile_rpc.sql`
   - `0013_swap_reviews_and_ratings.sql`
   - `0014_harden_swap_table_writes.sql`
5. **Configure Supabase Auth Redirect URLs:**
   In Supabase Dashboard → **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your deployed `https://<domain>/auth/callback`).
6. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and verify Supabase connectivity at [http://localhost:3000/api/health/supabase](http://localhost:3000/api/health/supabase).

---

## 9. Environment Variables

| Name                                   | Required    | Description                                                                                      | Example                                |
| -------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ | -------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes         | Base URL of your Supabase project                                                                | `https://your-project-ref.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes         | Public Supabase publishable (`sb_publishable_...`) or anon key                                   | `sb_publishable_your_key_here`         |
| `NEXT_PUBLIC_SITE_URL`                 | Recommended | Canonical public URL for metadata, sitemap, OG tags, and auth callbacks                          | `http://localhost:3000`                |
| `ALLOWED_CAMPUS_DOMAINS`               | Optional    | Server-only comma-separated list of allowed student email domains (empty allows any valid email) | `university.edu,college.ac.in`         |

---

## 10. Testing

PeerConnect uses Node's built-in test runner (`node --test`) with zero extra test runner dependencies:

```bash
# Run unit tests (20 tests across 4 suites)
npm test

# Run unit tests with experimental coverage report
npm run test:coverage

# Run full local quality gate (format:check, lint, typecheck, test:coverage, build)
npm run validate

# Run live HTTP integration & security boundary tests (requires production server running)
npm run build
npm run start -- -p 3105
TEST_BASE_URL=http://localhost:3105 npm run test:integration
```

- **Unit tests (`tests/unit/`):** Auth validation & redirect sanitization, onboarding/DOB/address/gender/skill validation, swap skill/cover-letter/review validation, peer deduplication, and hydration-safe date formatting.
- **Integration tests (`tests/integration/`):** Public SEO routes (`/`, `/login`, `/signup`, `/robots.txt`, `/sitemap.xml`, JSON-LD), unauthenticated redirects on all 7 protected routes, `401`/`405`/`404` API boundaries, and live `/api/health/supabase` connectivity.

---

## 11. Security

- **Server-Side Auth Verification:** `proxy.ts` verifies JWT claims via `supabase.auth.getClaims()`; Server Components, Server Actions, and Route Handlers verify identity via `supabase.auth.getUser()` (never trusting `getSession()` on the server).
- **Row Level Security & RPC-Only Writes:** Every Postgres table enforces `RLS`, private student ID cards live in a private Storage bucket, and `swap_requests`/`swap_reviews` disallow direct client writes (`0014`).
- **HTTP Security Headers:** Configured in `next.config.ts` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
- **Zero Secrets in Repo:** Only `NEXT_PUBLIC_*` publishable keys are used client-side; `.env.local` is gitignored and `npm audit` reports 0 vulnerabilities.

---

## 12. Accessibility & SEO

- **Accessibility:** Semantic HTML landmarks, `<html lang="en">`, skip-to-main-content link, `:focus-visible` high-contrast outlines, accessible form labels and ARIA attributes, keyboard-navigable custom dropdowns, and WCAG AA contrast compliance.
- **SEO / AEO / GEO:** Unique page titles and descriptions, canonical URLs, `app/robots.ts` (disallowing private routes), `app/sitemap.ts`, dynamic `app/opengraph-image.tsx` & `app/twitter-image.tsx` (1200×630), and Schema.org `WebSite` + `FAQPage` JSON-LD structured data.

---

## 13. Assumptions

- Students register with a valid email address; institutions deploying PeerConnect can restrict signups to official college domains via `ALLOWED_CAMPUS_DOMAINS`.
- All skill swaps are strictly **peer-to-peer and free**—PeerConnect does not process payments or act as a paid tutoring marketplace.
- Users must meet the minimum age check enforced during onboarding (`13+` in `lib/validation/onboarding.ts`, designed for college/campus students).
- Student ID card verification is stored privately for campus trust; automated OCR/admin approval workflows are out of scope for the hackathon MVP.

---

## 14. Limitations & Future Scope

- **AI / Semantic Match Scoring:** Compute weighted reciprocal match percentages (e.g., _"94% Mutual Match"_) using skill embeddings and study availability.
- **Built-in Session Scheduling:** Calendar slot picker and `.ics` invites directly inside accepted swap chat windows.
- **Campus Leaderboard & Verified Skill Hours:** Track completed swap sessions and recognize top campus mentors.
- **Application-Level Rate Limiting (`SEC-03`):** Add distributed rate limiting (e.g., Upstash Ratelimit) on auth actions, `/api/peers`, and messaging endpoints.
- **Component Modularization (`CODE-01`):** Break down larger interactive components (`onboarding-wizard.tsx`, `peer-discovery-board.tsx`, `profile-view.tsx`) into smaller sub-modules.
- **Authenticated E2E Test Suite (`TEST-01`):** Add Playwright end-to-end tests covering multi-student signup, onboarding, swap acceptance, realtime messaging, and 5-star reviews.

---

## 15. Documentation Index

### Root Documents

- [SECURITY.md](./SECURITY.md) — Security policy, vulnerability reporting, RLS/RPC controls, and HTTP headers
- [CONTRIBUTING.md](./CONTRIBUTING.md) — Local setup, engineering standards, migration rules, and PR verification gate
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) — Campus & open-source community standards and technical enforcement
- [CHANGELOG.md](./CHANGELOG.md) — Release history (`v0.1.0` Hackathon MVP, migrations `0001`–`0014`, and fixes)
- [DISCLOSURE.md](./DISCLOSURE.md) — Hackathon context, AI-assistance transparency, data privacy, and third-party services
- [AGENTS.md](./AGENTS.md) — Authoritative engineering & AI agent protocol
- [.env.example](./.env.example) — Committed environment variable template
- [LICENSE](./LICENSE) — MIT License

### Deep-Dive Guides (`/docs`)

- [docs/PROBLEM_STATEMENT.md](./docs/PROBLEM_STATEMENT.md) — Campus vertical problem analysis, personas, and impact goals
- [docs/USER_GUIDE.md](./docs/USER_GUIDE.md) — Step-by-step student handbook for onboarding, discovery, swaps, chat, and reviews
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System architecture, Mermaid diagrams, route map, and ER diagram
- [docs/API.md](./docs/API.md) — HTTP Route Handlers, Server Actions, and Postgres RPC contracts
- [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) — Sequential migrations (`0001`–`0014`), tables, RLS policies, and storage buckets
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — Sticker + pastel palette, WCAG AA contrast table, typography, and UI primitives
- [docs/SEO_AND_PERFORMANCE.md](./docs/SEO_AND_PERFORMANCE.md) — SEO/AEO/GEO metadata, OG cards, `next/image`, fonts, and performance metrics
- [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) — Step-by-step Vercel + Supabase production deployment & smoke-test checklist
- [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) — Quick-fix playbook for local, Supabase, Realtime, and build issues
- [docs/TESTING.md](./docs/TESTING.md) — Unit tests, coverage metrics, live HTTP integration tests, CSP audit, and CI
- [docs/ACCESSIBILITY.md](./docs/ACCESSIBILITY.md) — WCAG 2.1 AA contrast ratios, keyboard navigation, landmarks, and ARIA
- [docs/ETHICS_AND_SAFETY.md](./docs/ETHICS_AND_SAFETY.md) — Accepted-only chat, gender safety filters, anti-spam limits, and PII isolation
- [docs/PRIVACY_POLICY.md](./docs/PRIVACY_POLICY.md) — Data collection, PII isolation table, storage privacy, and user control
- [docs/TERMS_OF_SERVICE.md](./docs/TERMS_OF_SERVICE.md) — Free-only campus terms, academic integrity, and fair-use limits
- [docs/ROADMAP.md](./docs/ROADMAP.md) — Post-hackathon roadmap (AI match scoring, scheduling, moderation, E2E)
- [docs/LIMITATIONS_AND_FUTURE_SCOPE.md](./docs/LIMITATIONS_AND_FUTURE_SCOPE.md) — Detailed analysis of current MVP limitations and short/mid/long-term future scope
- [docs/DEMO.md](./docs/DEMO.md) — 3-minute live hackathon demo script and judge Q&A cheat sheet
- [docs/supabase-setup.md](./docs/supabase-setup.md) — Supabase project and SQL Editor setup guide
- [docs/auth-and-profiles.md](./docs/auth-and-profiles.md) — Auth & profile onboarding architecture notes

### GitHub Templates & CI (`.github/`)

- [.github/workflows/ci.yml](./.github/workflows/ci.yml) — Automated CI workflow (`lint`, `tsc`, `test`, `build`)
- [.github/PULL_REQUEST_TEMPLATE.md](./.github/PULL_REQUEST_TEMPLATE.md) — PR verification checklist
- [.github/ISSUE_TEMPLATE/bug_report.md](./.github/ISSUE_TEMPLATE/bug_report.md) & [.github/ISSUE_TEMPLATE/feature_request.md](./.github/ISSUE_TEMPLATE/feature_request.md) — Issue templates

---

## 16. License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
