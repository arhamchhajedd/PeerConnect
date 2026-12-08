# Live Demo Script & Judge Walkthrough — PeerConnect

This guide provides a crisp **3-minute** and **5-minute** walkthrough for demonstrating **PeerConnect** live to hackathon judges using two real student accounts (zero mock data).

---

## 1. Pre-Demo Preparation (2 Minutes Before Pitch)

1. Open two separate browser windows (e.g., **Window A: Normal Chrome** and **Window B: Incognito Chrome**) pointed at the live deployed URL.
2. Pre-create (or keep ready to register) two complementary campus accounts:
   - **Student A (Arham):** Teaches `Python`, `Next.js` · Wants to learn `English Speaking`, `UI Design`
   - **Student B (Riya):** Teaches `English Speaking`, `UI Design` · Wants to learn `Python`, `SQL`
3. Verify `GET /api/health/supabase` returns `{"status":"ok","service":"supabase"}`.

---

## 2. 3-Minute Core Demo Flow

### Minute 0:00–0:30 — Landing Page & Problem Hook

- Open `/` in Window A.
- Pitch: _"Every student is strong at one skill and stuck in another. Paid tutors are expensive, and campus talent is invisible. PeerConnect lets students trade skills 1-on-1 for free."_
- Highlight the clean landing page, campus-only positioning, and FAQ.

### Minute 0:30–1:15 — Guided Onboarding & Safety Setup

- Show `/onboarding` (or Student A's completed profile on `/profile`):
  - **Step 1:** Personal info, gender, DOB, structured address.
  - **Step 2:** College details + private student ID card upload (stored in private `student-id-cards` bucket).
  - **Step 3:** Skills Studio (teach & learn skills with auto-categorization).
- On `/profile`, briefly show the interactive drag/zoom **Avatar Cropper** and pastel **Banner Shuffle**.

### Minute 1:15–2:00 — Dual-Mode Discovery & Swap Request

- Open `/dashboard` in Window A.
- Toggle **Learning Mode ⇄ Teaching Mode** to show reciprocal matching.
- Demonstrate **Same Campus / All Campuses** scope toggle, **Category pills**, and **Safety Preference** (`Everyone` / `Female only` / `Male only`).
- Click Student B's card to open her public profile (`/students/[id]`): point out **zero PII exposure** (no email, phone, DOB, address, or ID card) alongside skills and star rating.
- Click **Request Swap**: select skills via strict multi-select dropdowns, type a short cover letter, and submit (highlight the DB-enforced **5 swaps/day cap**).

### Minute 2:00–2:45 — Acceptance & Accepted-Only Real-Time Chat

- Switch to **Window B (Student B)** → open `/swaps` (note the incoming badge in the header).
- Show the cover letter and click **Accept**.
- Point out: _Before acceptance, neither student could DM the other — preventing unsolicited messages._
- Open `/messages` side-by-side in **Window A & Window B**: send a message from Student A and watch it appear **instantly in real time** in Window B via Supabase Realtime.

### Minute 2:45–3:00 — Completion, 5-Star Review & Trust Loop

- Click **Mark Complete** in Window A → select **5 stars** and write a short review in `CompleteReviewModal`.
- Open Student B's public profile (`/students/[id]`) to show the updated **average star rating, review count, and written review** live from Postgres.

---

## 3. Judge Q&A Cheat Sheet

| Likely Judge Question                                           | Concise, Evidence-Backed Answer                                                                                                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Is this real data or mocked?**                                | 100% real Supabase Auth, Postgres, Realtime, and Storage. Zero mock data in production.                                                                                                                            |
| **How do you prevent spam or harassment?**                      | Three DB-enforced layers: (1) 5 swap requests/24h cap in Postgres RPC, (2) accepted-only messaging RLS on `swap_messages`, and (3) gender safety filter (`preferred_peer_gender`) enforced in `list_campus_peers`. |
| **Can someone bypass the 5/day limit via the browser console?** | No. Migration `0014_harden_swap_table_writes.sql` revokes direct `INSERT`/`UPDATE`/`DELETE` on `swap_requests` and `swap_reviews`. All writes must go through `SECURITY DEFINER` RPCs.                             |
| **What happens to uploaded student ID cards?**                  | Stored in a private Supabase Storage bucket (`student-id-cards`, `public = false`) with owner-only RLS; never exposed on public profiles.                                                                          |
| **How is it tested?**                                           | 15 unit tests (`90.17%` line coverage), 18 live HTTP security/route integration tests, `tsc --noEmit`, `eslint` (0 warnings), `next build`, live Chrome CSP check (0 violations), and GitHub Actions CI.           |
