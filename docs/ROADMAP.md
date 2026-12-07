# Product & Engineering Roadmap — PeerConnect

This roadmap outlines the evolution of **PeerConnect** from the **v0.1.0 Hackathon MVP** into a campus-scale, multi-university peer-learning network.

---

## 1. Completed — v0.1.0 (Hackathon MVP)

- [x] Full Next.js 16 (`proxy.ts`) + React 19 + TypeScript 5 + Supabase stack with **zero mock data**.
- [x] Email/password authentication with PKCE callback and optional `ALLOWED_CAMPUS_DOMAINS`.
- [x] 3-step onboarding with structured address, gender, DOB, private student ID card upload, and Skills Studio.
- [x] Dual-mode **Learning ⇄ Teaching** peer discovery with search, categories, campus scope, gender safety filters, and infinite scroll.
- [x] Swap requests with strict multi-select skills, cover letters (`≤600` chars), and DB-enforced 5/day limit.
- [x] Split-pane real-time messaging (`/messages`) locked strictly to accepted/completed swaps via RLS.
- [x] 5-star review system & zero-PII public campus student profiles (`/students/[id]`).
- [x] Security hardening: RPC-only writes (`0014`), HTTP security headers + CSP (0 Chrome violations), `next/image` avatars, WCAG AA contrast fixes, unit + integration tests, and GitHub Actions CI.

---

## 2. Phase 1 — Smarter Matching & Study Coordination (v0.2.0)

*Goal: Increase swap completion rate and make matching feel effortless.*

- **Weighted Reciprocal Match Score (`"94% Mutual Match"`):**
  - Rank peers by two-way skill overlap (you teach what they want AND they teach what you want), same-campus boost, and peer review rating.
  - Display highlighted *"Mutual match"* badges on discovery cards.
- **Built-In Session Scheduler & `.ics` Calendar Invites:**
  - Let accepted swap partners propose study slots (date, time, online link or campus library location) directly inside `/messages`.
  - Generate one-click `.ics` downloads and Google Calendar links.
- **Email & In-App Notifications:**
  - Notify students when they receive a swap request, when a request is accepted, or when an unread message arrives while offline.
- **Semantic Skill Synonyms:**
  - Match related terms automatically (e.g., `JS` ↔ `JavaScript`, `DSA` ↔ `Data Structures`, `Spoken English` ↔ `English Communication`).

---

## 3. Phase 2 — Trust, Moderation & Engineering Scale (v0.3.0)

*Goal: Harden PeerConnect for thousands of concurrent students across multiple colleges.*

- **Application-Level Rate Limiting (`SEC-03`):**
  - Add distributed IP + user rate limiting (Upstash Ratelimit or Supabase Edge) on login/signup, `/api/peers`, and `sendSwapMessageAction`.
- **Report & Block Safety Controls:**
  - One-click **Block User** (immediately hides peer from discovery and locks chat) and **Report** workflow for inappropriate cover letters, messages, or reviews.
- **Component Modularization (`CODE-01`):**
  - Split `onboarding-wizard.tsx`, `peer-discovery-board.tsx`, and `profile-view.tsx` into focused sub-components for faster iteration and smaller client chunks.
- **Authenticated E2E & Database Test Suite (`TEST-01`):**
  - Add Playwright multi-user E2E tests covering signup → onboarding → swap → realtime chat → review in a staging Supabase project.
  - Add `pgTAP` SQL tests verifying every RLS policy and `0014` write revocation automatically.

---

## 4. Phase 3 — Campus Ecosystem & Institutional Adoption (v1.0.0)

*Goal: Partner directly with colleges, student clubs, and placement cells.*

- **Campus Leaderboard & Verified Skill Hours:**
  - Track completed swap sessions and award verified campus mentor badges (e.g., *"Top Python Mentor — 10 Swaps Completed"*) exportable to resumes/LinkedIn.
- **Institutional Admin ID Verification Portal:**
  - Role-based campus admin view to review private student ID cards and grant a **Verified Campus Student** checkmark.
- **Group Study Circles (1-to-Many Micro-Workshops):**
  - Allow highly rated peer mentors to host free 30-minute exam-prep or interview-prep mini-sessions for 3–5 campus peers.
- **Multi-Campus Analytics Dashboard (Anonymized):**
  - Provide college student-success teams with aggregate, anonymized insights into top skill gaps on campus (e.g., high demand for Maths/English help before midterms).
