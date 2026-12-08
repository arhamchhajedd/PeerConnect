# Limitations & Future Scope — PeerConnect

This document transparently outlines the current **known limitations** of the **PeerConnect v0.1.0 Hackathon MVP** alongside a structured, engineering-grounded **Future Scope** for scaling PeerConnect into a production multi-campus ecosystem.

---

## 1. Current Known Limitations

### 1.1 Matching & Discovery Limitations

- **Deterministic Skill & Category Matching Only:** Peer discovery (`list_campus_peers` RPC and `components/dashboard/peer-discovery-board.tsx`) currently matches students by exact skill tags, keyword search, and 8 predefined categories (`lib/skills/categories.ts`). It does not yet resolve skill synonyms (e.g., `JS` ↔ `JavaScript`, `DSA` ↔ `Data Structures`) or rank peers with a weighted reciprocal percentage score.
- **No Schedule / Availability Filtering:** Students cannot yet specify preferred study days/times (e.g., _Weekday evenings_, _Weekend mornings_) or filter peers by overlapping campus availability.

### 1.2 Campus Verification & Moderation Limitations

- **Manual / Self-Uploaded Student ID Card:** During Step 2 of onboarding, students upload a college ID card into the private `student-id-cards` bucket (`0003_structured_address_dob_and_id_card.sql`). However, there is currently no institutional admin review queue or automated OCR verification to grant a _"Verified Student"_ badge.
- **Open Email Domain Default for Evaluation:** `ALLOWED_CAMPUS_DOMAINS` is supported server-side in `app/auth/actions.ts`, but left empty by default so judges and testers can register with any valid email during hackathon evaluation. Campus deployments must configure institutional domains (e.g., `college.edu,nmiet.edu.in`).
- **No In-App Report / Block Workflow Yet:** While accepted-only messaging (`0011_swap_messages.sql`), gender safety filters (`0009`), and the 5/day swap cap (`0010`) prevent unsolicited contact and spam, students do not yet have a one-click **Block User** or **Report Content** moderation flow.

### 1.3 Communication & Session Workflow Limitations

- **No Built-In Session Scheduler or Calendar Invites:** Accepted swap partners coordinate meeting times via real-time text chat (`/messages`), without a structured slot picker, `.ics` calendar export, or automated session reminders.
- **No Offline Push / Email Notifications:** Incoming swap requests, acceptances, and new chat messages update in-app (and live via Supabase Realtime while `/messages` is open), but do not yet trigger email or web-push notifications when a student is offline.
- **Text-Only Chat:** Swap conversations (`swap_messages`) support plain text (`1–1000` characters) without file/notes attachments, code-snippet blocks, or integrated video-call links.

### 1.4 Security, Performance & Engineering Limitations

- **No Distributed Application-Level Rate Limiter (`SEC-03`):** Swap request creation is hard-capped at **5 requests per rolling 24 hours** inside PostgreSQL (`create_swap_request` RPC), and direct table writes are revoked (`0014_harden_swap_table_writes.sql`). However, authentication actions, `GET /api/peers`, and `sendSwapMessageAction` do not yet have a distributed IP/user rate limiter (e.g., Upstash Ratelimit).
- **Large Interactive Client Components (`CODE-01`):** Three feature workspaces (`components/onboarding/onboarding-wizard.tsx`, `components/dashboard/peer-discovery-board.tsx`, and `components/profile/profile-view.tsx`) remain monolithic files (`930–1,220+` lines) that should be split into smaller sub-components for easier long-term maintenance and tighter bundle splitting.
- **Manual SQL Migration Application:** All 14 sequential migrations (`supabase/migrations/0001`–`0014`) are applied manually via the Supabase SQL Editor rather than an automated CI/CD migration runner (`supabase db push`).

### 1.5 Testing Limitations

- **No Authenticated Multi-User E2E Suite (`TEST-01`):** PeerConnect currently has **15 unit tests** (`90.17%` line coverage) and **18 live HTTP route/security integration tests**, plus live Chrome CSP and responsive audits. However, automated multi-account Playwright E2E tests (covering full signup → onboarding → swap → realtime chat → review) and `pgTAP` SQL RLS tests are not yet automated in CI.

---

## 2. Future Scope

### 2.1 Short-Term — Smarter Matching & Study Sessions (`v0.2.0`)

| Feature                                  | Problem Solved                                                                  | Planned Technical Approach                                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Weighted Reciprocal Match Score**      | Helps students spot the strongest two-way matches instantly                     | Compute a 0–100% score combining mutual teach/learn overlap, same-campus boost, and peer star rating; render a _"Mutual Match %"_ sticker badge on `/dashboard`. |
| **Semantic Skill Synonym Normalization** | Prevents missed matches between `JS` and `JavaScript` or `DSA` and `Algorithms` | Add a canonical skill alias dictionary (and optional `pgvector` embeddings in Supabase) inside `list_campus_peers`.                                              |
| **Session Scheduler & `.ics` Invites**   | Eliminates back-and-forth scheduling friction in chat                           | Add a `swap_sessions` table with proposed time slots, campus location / online link, accept/reschedule states, and `.ics` download inside `/messages`.           |
| **Email & Push Notifications**           | Brings students back promptly when a swap is accepted or messaged               | Trigger transactional notifications via Supabase Edge Functions on `swap_requests` and `swap_messages` inserts.                                                  |

---

### 2.2 Mid-Term — Trust, Moderation & Production Hardening (`v0.3.0`)

| Feature                                     | Problem Solved                                                           | Planned Technical Approach                                                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Report & Block Safety Controls**          | Gives students immediate recourse against inappropriate behavior         | Add `user_blocks` and `abuse_reports` tables with RLS; immediately exclude blocked users from `list_campus_peers`, `swap_requests`, and `swap_messages`.   |
| **Distributed Rate Limiting (`SEC-03`)**    | Protects auth, peer search, and chat from automated scraping or flooding | Add sliding-window IP + `user.id` rate limiting in Next.js Route Handlers and Server Actions (e.g., Upstash Redis Ratelimit).                              |
| **Component Modularization (`CODE-01`)**    | Improves maintainability and reduces per-route client JS payload         | Split `onboarding-wizard.tsx` by step, extract `PeerCard` & `FilterBar` from `peer-discovery-board.tsx`, and split `profile-view.tsx` into focused panels. |
| **Automated E2E & RLS Testing (`TEST-01`)** | Prevents regressions across authenticated two-student flows              | Add Playwright E2E suite against a staging Supabase project + `pgTAP` database policy tests in GitHub Actions.                                             |

---

### 2.3 Long-Term — Multi-Campus Ecosystem & Institutional Adoption (`v1.0.0`)

| Feature                                       | Impact on Campus Ecosystem                                          | Planned Technical Approach                                                                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Institutional Admin ID Verification**       | Establishes official college-verified trust across campuses         | Role-based campus admin dashboard using signed short-lived URLs for `student-id-cards` to approve and grant a **Verified Student** badge.     |
| **Campus Leaderboard & Verified Skill Hours** | Rewards helpful peer mentors with portfolio-ready proof of teaching | Track completed swap sessions and mentor ratings per campus; allow students to export a verified mentorship summary for resumes and LinkedIn. |
| **Micro Study Circles (1-to-Many)**           | Lets top-rated student mentors help 3–5 peers before exams          | Extend swap sessions to small-group campus study rooms for high-demand topics (Calculus, DSA, Placement English).                             |
| **Anonymized Campus Skill-Gap Analytics**     | Helps colleges identify where students need extra academic support  | Aggregate, non-PII dashboards for faculty/student clubs showing top requested vs. available skills per department.                            |
| **Automated CI Database Migrations**          | Enables zero-downtime staging and production schema deployments     | Wire `supabase db push` with staging branch previews inside GitHub Actions.                                                                   |

---

## 3. Summary

PeerConnect v0.1.0 proves the complete end-to-end campus skill-swapping loop with **real authentication, PostgreSQL RLS + RPC-only security, accepted-only real-time chat, gender safety filters, and 5-star reviews**. The roadmap above focuses on deepening match intelligence, strengthening campus moderation, and scaling reliably across colleges—while keeping PeerConnect **100% free and student-first**.
