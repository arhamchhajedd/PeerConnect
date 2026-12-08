# Ethics, Safety & Privacy — PeerConnect

Because **PeerConnect** connects college students for 1-on-1 peer learning, student safety, anti-harassment controls, and data minimization are built directly into the database and application architecture—not bolted on as UI afterthoughts.

---

## 1. Anti-Harassment & Consent-First Design

### 1.1 Accepted-Only Real-Time Messaging

- Students **cannot** send unsolicited direct messages to strangers.
- Both the UI and PostgreSQL Row Level Security (`0011_swap_messages.sql`) block reading or inserting messages unless a `swap_requests` row exists between the two users with `status IN ('accepted', 'completed')`.
- If a student declines a request, no chat channel is ever unlocked.

### 1.2 Gender Safety Preferences

- Every student can configure their **Peer Discovery Safety Preference** (`Everyone`, `Female only`, or `Male only`) on the dashboard (`0009_gender_and_peer_preferences.sql`).
- Filtering is enforced **inside the Postgres `list_campus_peers` RPC**, not merely hidden on the client—ensuring filtered peers are never returned in network payloads.

### 1.3 Anti-Spam Daily Swap Cap

- Students are limited to **5 swap requests per rolling 24-hour window** (`0010_swap_requests_and_limits.sql`), enforced atomically inside `create_swap_request` RPC.
- Strict multi-select skill picking prevents spammy free-text skill injection, and cover letters are capped at 600 characters.
- Duplicate pending/active swaps between the same pair of students are prevented at the database level.

---

## 2. Privacy & Data Minimization

### 2.1 Strict PII Isolation on Public Profiles

When viewing another student's profile (`/students/[id]`), data is fetched exclusively via `get_student_public_profile` (`0012` & `0013`), which returns **only**:

- Display name, campus name, department, academic year, bio, avatar URL, banner theme, skills taught/learned, average star rating, review count, and swap reviews.

The following private fields are **never** exposed to other users:

- Email address
- Phone number
- Date of birth
- Street address, city, state, and pincode
- Uploaded student ID card storage path

### 2.2 Private Student ID Card Storage

- Uploaded college ID cards are stored in the private `student-id-cards` bucket (`public = false`, `0003_structured_address_dob_and_id_card.sql`).
- Storage RLS policies restrict `SELECT`/`INSERT`/`UPDATE`/`DELETE` strictly to the owning user's folder (`${auth.uid()}/...`).

---

## 3. Fairness, Equity & Academic Integrity

- **100% Free & Non-Monetary:** PeerConnect never charges students or allows paid listings, keeping peer learning accessible regardless of financial background.
- **Reciprocal Accountability:** Both participants can complete a swap and leave a transparent **1–5 star rating and review** (`swap_reviews`, unique per `(swap_id, reviewer_id)`), building campus trust organically.
- **No Fake Social Proof:** PeerConnect never displays fabricated user counts, fake testimonials, or seeded bot profiles in production.
- **Academic Integrity:** PeerConnect is designed for skill coaching, concept explanation, and practice—not contract cheating or submitting work on another student's behalf.

---

## 4. Planned Safety Enhancements

- **Report & Block Workflow:** Allow students to block a peer or flag inappropriate cover letters, messages, or reviews for campus moderation.
- **Institutional Admin Verification:** Optional college-admin portal to verify uploaded student ID cards and grant a verified campus badge.
- **Automated Abuse Rate Limiting:** Distributed rate limiting on messaging and auth endpoints (`SEC-03`).
