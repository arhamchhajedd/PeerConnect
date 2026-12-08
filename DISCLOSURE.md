# Disclosures & Transparency — PeerConnect

This document provides clear disclosures regarding the development, AI assistance, data handling, third-party services, and scope of **PeerConnect** for hackathon judges, contributors, and campus users.

---

## 1. Hackathon & Project Context

- **Event / Track:** _Campus & Industries | Build Smarter Ecosystems_ — **Campus Environment** vertical.
- **Author:** Arham Chhajed (`@arhamchhajedd`).
- **Status:** Functional full-stack hackathon MVP backed by real Supabase Auth, Postgres (RLS + RPCs), Realtime, and Storage — **zero fake/mock data in production paths**.

---

## 2. AI Assistance Disclosure

AI coding assistants were used during development as engineering pair-programmers for:

- Scaffolding Next.js 16 App Router routes, TypeScript validation utilities, and SQL migrations.
- Auditing security boundaries, RLS policies, WCAG AA contrast ratios, and HTTP security headers.
- Authoring unit/integration tests and technical documentation.

All architectural decisions, product specifications, database migrations, Supabase configuration, and final verification were reviewed, tested, and validated directly against the live codebase (`tsc`, `eslint`, `node --test`, `next build`, and Chrome DevTools CSP verification).

---

## 3. Data & Privacy Disclosure

- **What data PeerConnect collects:**
  - Account credentials (managed by Supabase Auth; passwords are never stored in application tables).
  - Student profile details: name, gender, date of birth, phone, structured address, college name, department, academic year, bio, avatar image, and optional student ID card photo.
  - Skills taught/learned, swap requests (including cover letters), accepted swap chat messages, and 1–5 star reviews.
- **What is visible to other campus students:**
  - Only non-PII campus profile data (`display_name`, `campus_name`, `department`, `academic_year`, `bio`, `avatar_url`, `banner_theme`, skills, average star rating, and received swap reviews) via `get_student_public_profile`.
- **What is NEVER exposed to other users:**
  - Email address, phone number, date of birth, street address/pincode, and uploaded student ID card photos (`student-id-cards` is a private bucket with owner-only RLS).
- **Monetization:** PeerConnect is **100% free** and strictly peer-to-peer. It does not process payments, take commissions, or sell student data.

---

## 4. Third-Party Services & Dependencies

| Service / Package                                 | Role                                                         | Data Shared                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| **Supabase** (Auth, Postgres, Realtime, Storage)  | Primary backend infrastructure                               | User auth, profile/swap/message/review records, uploaded avatars & ID cards |
| **Google Fonts** (bundled via `next/font/google`) | Self-hosted `Plus Jakarta Sans` & `Geist Mono` at build time | None at runtime (served as self-hosted `.woff2` from `/_next/static/media`) |
| **Vercel** _(recommended deployment host)_        | Next.js hosting & edge delivery                              | Standard HTTP request metadata                                              |

---

## 5. Known Limitations & Non-Production Disclaimers

- **ID Card Verification:** Uploaded student ID cards are stored privately for campus trust, but automated OCR verification or an institutional admin review portal is not yet implemented.
- **Email Domain Gate:** `ALLOWED_CAMPUS_DOMAINS` is optional and empty by default so judges and testers can sign up easily during evaluation; campus deployments should set institutional domains (e.g., `university.edu,college.ac.in`).
- **Moderation & Safety:** While accepted-only messaging, gender safety filters, and daily swap caps mitigate abuse, a formal user reporting/blocking workflow and distributed rate limiter are planned for post-hackathon rollout.
